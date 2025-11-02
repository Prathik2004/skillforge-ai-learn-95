import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Review {
  id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  profiles: {
    full_name: string;
    avatar_url: string;
  };
}

interface CourseReviewsProps {
  courseId: string;
}

export const CourseReviews = ({ courseId }: CourseReviewsProps) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, [courseId]);

  const fetchReviews = async () => {
    const { data, error } = await supabase
      .from("course_reviews")
      .select("*")
      .eq("course_id", courseId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching reviews:", error);
      return;
    }

    // Fetch profiles separately
    const reviewsWithProfiles = await Promise.all(
      (data || []).map(async (review) => {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, avatar_url")
          .eq("id", review.user_id)
          .single();
        
        return {
          ...review,
          profiles: profile || { full_name: "Unknown User", avatar_url: "" }
        };
      })
    );

    setReviews(reviewsWithProfiles as Review[]);
    
    if (user) {
      const myReview = reviewsWithProfiles.find((r) => r.user_id === user.id);
      if (myReview) {
        setUserReview(myReview as Review);
        setRating(myReview.rating);
        setComment(myReview.comment || "");
      }
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Please sign in to leave a review");
      return;
    }

    setIsSubmitting(true);

    const reviewData = {
      user_id: user.id,
      course_id: courseId,
      rating,
      comment: comment.trim(),
    };

    const { error } = userReview
      ? await supabase
          .from("course_reviews")
          .update(reviewData)
          .eq("id", userReview.id)
      : await supabase.from("course_reviews").insert(reviewData);

    if (error) {
      toast.error("Failed to submit review");
      console.error(error);
    } else {
      toast.success(userReview ? "Review updated!" : "Review submitted!");
      setShowForm(false);
      fetchReviews();
    }

    setIsSubmitting(false);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold">Student Reviews</h3>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i <= Math.round(Number(avgRating))
                        ? "text-primary fill-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              <span className="text-lg font-semibold">{avgRating}</span>
              <span className="text-muted-foreground">({reviews.length} reviews)</span>
            </div>
          </div>
          {user && !showForm && (
            <Button onClick={() => setShowForm(true)} variant="outline">
              {userReview ? "Edit Review" : "Write Review"}
            </Button>
          )}
        </div>

        {showForm && (
          <div className="border-t pt-6 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Your Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    onClick={() => setRating(i)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        i <= rating ? "text-primary fill-primary" : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Your Review</label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this course..."
                rows={4}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </Button>
              <Button onClick={() => setShowForm(false)} variant="outline">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Card>

      <div className="space-y-4">
        {reviews.map((review) => (
          <Card key={review.id} className="p-6">
            <div className="flex gap-4">
              <img
                src={review.profiles?.avatar_url || "/placeholder.svg"}
                alt={review.profiles?.full_name}
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold">{review.profiles?.full_name}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i <= review.rating
                                ? "text-primary fill-primary"
                                : "text-muted-foreground"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                {review.comment && <p className="text-muted-foreground">{review.comment}</p>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
