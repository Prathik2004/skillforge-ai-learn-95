import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get auth header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    // Get user from JWT
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      throw new Error("Invalid user token");
    }

    // Fetch user's enrolled courses and progress
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select(`
        *,
        courses:course_id (
          title,
          category,
          level
        )
      `)
      .eq("user_id", user.id);

    // Fetch all available courses
    const { data: allCourses } = await supabase
      .from("courses")
      .select("id, title, category, level, description, rating")
      .order("rating", { ascending: false })
      .limit(20);

    // Build user profile for AI
    const userProfile = {
      enrolledCourses: enrollments?.map(e => ({
        title: e.courses?.title,
        category: e.courses?.category,
        level: e.courses?.level,
        progress: e.progress,
      })) || [],
      averageProgress: enrollments?.length 
        ? enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length 
        : 0,
    };

    const enrolledIds = enrollments?.map(e => e.course_id) || [];
    const availableCourses = allCourses?.filter(c => !enrolledIds.includes(c.id)) || [];

    console.log("User profile:", userProfile);
    console.log("Available courses:", availableCourses.length);

    // Call Lovable AI for recommendations
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are an AI learning advisor for SkillForge, an e-learning platform. 
Your job is to recommend courses based on the user's learning history and goals.
Analyze their enrolled courses, progress, and interests to suggest 3-5 relevant courses.
Consider their skill level progression and complementary skills.
Return ONLY a JSON array of course IDs that you recommend, ordered by relevance.
Format: ["course-id-1", "course-id-2", "course-id-3"]`
          },
          {
            role: "user",
            content: `User Learning Profile:
${JSON.stringify(userProfile, null, 2)}

Available Courses:
${JSON.stringify(availableCourses.map(c => ({
  id: c.id,
  title: c.title,
  category: c.category,
  level: c.level,
  description: c.description?.substring(0, 150),
  rating: c.rating
})), null, 2)}

Recommend 3-5 courses that would be most beneficial for this user's learning journey.
Consider:
1. Skill progression (if they're taking beginner courses, suggest intermediate next)
2. Complementary skills (e.g., if learning frontend, suggest backend or design)
3. High-quality courses (higher ratings)
4. Category diversity while maintaining relevance

Return ONLY the JSON array of course IDs.`
          }
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI Gateway error:", aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI service unavailable. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error("AI Gateway request failed");
    }

    const aiData = await aiResponse.json();
    const aiContent = aiData.choices?.[0]?.message?.content;

    console.log("AI Response:", aiContent);

    // Parse AI response (extract JSON array)
    let recommendedIds: string[] = [];
    try {
      // Try to extract JSON array from response
      const jsonMatch = aiContent.match(/\[.*\]/s);
      if (jsonMatch) {
        recommendedIds = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error("Failed to parse AI response:", e);
      // Fallback: return top-rated courses
      recommendedIds = availableCourses.slice(0, 3).map(c => c.id);
    }

    // Fetch full course details for recommendations
    const { data: recommendedCourses } = await supabase
      .from("courses")
      .select("*")
      .in("id", recommendedIds);

    // Reorder based on AI recommendations
    const orderedCourses = recommendedIds
      .map(id => recommendedCourses?.find(c => c.id === id))
      .filter(Boolean);

    console.log("Recommended courses:", orderedCourses?.length);

    return new Response(
      JSON.stringify({ 
        recommendations: orderedCourses,
        reason: "Based on your learning progress and interests"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in ai-course-recommendations:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
