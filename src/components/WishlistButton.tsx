import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Heart } from "lucide-react";

interface WishlistButtonProps {
  courseId: string;
}

const WishlistButton = ({ courseId }: WishlistButtonProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.id) {
      checkWishlistStatus();
    }
  }, [user?.id, courseId]);

  const checkWishlistStatus = async () => {
    if (!user?.id) return;

    const { data } = await supabase
      .from("course_wishlists")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .maybeSingle();

    setIsInWishlist(!!data);
  };

  const handleToggle = async () => {
    if (!user?.id) {
      toast({
        title: "Authentication required",
        description: "Please log in to add courses to your wishlist",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      if (isInWishlist) {
        const { error } = await supabase
          .from("course_wishlists")
          .delete()
          .eq("user_id", user.id)
          .eq("course_id", courseId);

        if (error) throw error;

        setIsInWishlist(false);
        toast({
          title: "Removed from wishlist",
        });
      } else {
        const { error } = await supabase
          .from("course_wishlists")
          .insert({
            user_id: user.id,
            course_id: courseId,
          });

        if (error) throw error;

        setIsInWishlist(true);
        toast({
          title: "Added to wishlist",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleToggle}
      disabled={loading}
      variant={isInWishlist ? "default" : "outline"}
      size="icon"
    >
      <Heart className={`h-4 w-4 ${isInWishlist ? "fill-current" : ""}`} />
    </Button>
  );
};

export default WishlistButton;