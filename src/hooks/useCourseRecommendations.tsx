import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useCourseRecommendations = (userId: string | undefined) => {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!userId) return;

    const fetchRecommendations = async () => {
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase.functions.invoke(
          "ai-course-recommendations",
          {
            headers: {
              Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
            },
          }
        );

        if (error) {
          throw error;
        }

        setRecommendations(data.recommendations || []);
      } catch (err: any) {
        console.error("Error fetching recommendations:", err);
        setError(err.message);
        
        if (err.message?.includes("429") || err.message?.includes("rate limit")) {
          toast({
            title: "Rate limit exceeded",
            description: "Too many requests. Please try again later.",
            variant: "destructive",
          });
        } else if (err.message?.includes("402")) {
          toast({
            title: "Service unavailable",
            description: "AI recommendations temporarily unavailable.",
            variant: "destructive",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [userId, toast]);

  return { recommendations, loading, error };
};
