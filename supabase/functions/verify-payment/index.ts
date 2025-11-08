import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Client for auth
  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  // Admin client for bypassing RLS
  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user) throw new Error("User not authenticated");

    const { sessionId } = await req.json();
    if (!sessionId) throw new Error("Session ID is required");

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Retrieve the session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      throw new Error("Payment not completed");
    }

    const courseId = session.metadata?.courseId;
    if (!courseId) throw new Error("Course ID not found in session");

    // Check if payment already recorded using admin client
    const { data: existingPayment } = await supabaseAdmin
      .from("payments")
      .select("id")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    if (existingPayment) {
      // Payment already processed, return success
      return new Response(
        JSON.stringify({ success: true, alreadyProcessed: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // Record payment using admin client
    const { error: paymentError } = await supabaseAdmin.from("payments").insert({
      user_id: user.id,
      course_id: courseId,
      stripe_session_id: sessionId,
      stripe_payment_intent_id: session.payment_intent as string,
      amount: (session.amount_total || 0) / 100,
      status: "completed",
    });

    if (paymentError && paymentError.code !== "23505") {
      // Ignore duplicate key errors, but throw other errors
      throw paymentError;
    }

    // Check if already enrolled using admin client
    const { data: existingEnrollment } = await supabaseAdmin
      .from("enrollments")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .maybeSingle();

    if (!existingEnrollment) {
      // Get total lessons count
      const { count: totalLessons } = await supabaseAdmin
        .from("course_lessons")
        .select("*", { count: "exact", head: true })
        .eq("course_id", courseId);

      // Create enrollment using admin client to bypass RLS
      const { error: enrollmentError } = await supabaseAdmin.from("enrollments").insert({
        user_id: user.id,
        course_id: courseId,
        progress: 0,
        completed_lessons: 0,
        total_lessons: totalLessons || 0,
      });

      if (enrollmentError && enrollmentError.code !== "23505") {
        // Ignore duplicate errors, but throw other errors
        console.error("Enrollment error:", enrollmentError);
        throw enrollmentError;
      }

      // Update course student count
      const { data: courseData } = await supabaseAdmin
        .from("courses")
        .select("total_students")
        .eq("id", courseId)
        .single();
      
      if (courseData) {
        await supabaseAdmin
          .from("courses")
          .update({ total_students: (courseData.total_students || 0) + 1 })
          .eq("id", courseId);
      }
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: any) {
    console.error("Payment verification error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
