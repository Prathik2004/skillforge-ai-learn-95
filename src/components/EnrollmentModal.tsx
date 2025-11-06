import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CreditCard, Lock, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface EnrollmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  courseTitle: string;
  coursePrice: number;
  userId: string;
}

const EnrollmentModal = ({
  open,
  onOpenChange,
  courseId,
  courseTitle,
  coursePrice,
  userId,
}: EnrollmentModalProps) => {
  const [loading, setLoading] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: "",
    cardName: "",
    expiryDate: "",
    cvv: "",
    agreeTerms: false,
  });
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.agreeTerms) {
      toast({
        title: "Agreement required",
        description: "Please agree to the terms and conditions",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Get total lessons count
      const { count: totalLessons } = await supabase
        .from("course_lessons")
        .select("*", { count: "exact", head: true })
        .eq("course_id", courseId);

      // Insert enrollment into database
      const { data, error } = await supabase.from("enrollments").insert({
        user_id: userId,
        course_id: courseId,
        progress: 0,
        completed_lessons: 0,
        total_lessons: totalLessons || 0,
      }).select().single();

      if (error) {
        if (error.code === "23505") {
          // Unique constraint violation - already enrolled
          toast({
            title: "Already enrolled",
            description: "You're already enrolled in this course!",
            variant: "destructive",
          });
        } else {
          throw error;
        }
      } else {
        // Update course student count (optional, non-blocking)
        const { data: courseData } = await supabase
          .from("courses")
          .select("total_students")
          .eq("id", courseId)
          .single();
        
        if (courseData) {
          supabase
            .from("courses")
            .update({ total_students: (courseData.total_students || 0) + 1 })
            .eq("id", courseId)
            .then(() => console.log("Student count updated"));
        }

        setEnrolled(true);
        toast({
          title: "Enrollment successful! 🎉",
          description: "Welcome to the course. Let's start learning!",
        });

        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      }
    } catch (error: any) {
      console.error("Enrollment error:", error);
      toast({
        title: "Enrollment failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (enrolled) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-4 p-4 rounded-full gradient-primary">
              <CheckCircle2 className="h-12 w-12 text-primary-foreground" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Successfully Enrolled!</h2>
            <p className="text-muted-foreground mb-6">
              You're now enrolled in {courseTitle}
            </p>
            <p className="text-sm text-muted-foreground">
              Redirecting to your dashboard...
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Enroll in Course</DialogTitle>
          <DialogDescription>
            Complete your enrollment for <strong>{courseTitle}</strong>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleEnroll} className="space-y-6">
          {/* Price Summary */}
          <div className="p-4 rounded-lg bg-muted/50 border border-border">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Course Price</span>
              <span className="font-semibold">${coursePrice}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Tax</span>
              <span className="font-semibold">$0.00</span>
            </div>
            <div className="pt-2 border-t border-border flex justify-between items-center">
              <span className="font-bold">Total</span>
              <span className="text-2xl font-bold text-primary">
                ${coursePrice}
              </span>
            </div>
          </div>

          {/* Payment Form */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4" />
              <span>Secure payment processing</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  className="pl-10"
                  value={formData.cardNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, cardNumber: e.target.value })
                  }
                  required
                  disabled={loading}
                  maxLength={19}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardName">Cardholder Name</Label>
              <Input
                id="cardName"
                placeholder="John Doe"
                value={formData.cardName}
                onChange={(e) =>
                  setFormData({ ...formData, cardName: e.target.value })
                }
                required
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input
                  id="expiryDate"
                  placeholder="MM/YY"
                  value={formData.expiryDate}
                  onChange={(e) =>
                    setFormData({ ...formData, expiryDate: e.target.value })
                  }
                  required
                  disabled={loading}
                  maxLength={5}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  type="password"
                  value={formData.cvv}
                  onChange={(e) =>
                    setFormData({ ...formData, cvv: e.target.value })
                  }
                  required
                  disabled={loading}
                  maxLength={4}
                />
              </div>
            </div>
          </div>

          {/* Terms */}
          <div className="flex items-start gap-2">
            <Checkbox
              id="terms"
              checked={formData.agreeTerms}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, agreeTerms: checked as boolean })
              }
              disabled={loading}
            />
            <label
              htmlFor="terms"
              className="text-sm text-muted-foreground leading-relaxed cursor-pointer"
            >
              I agree to the terms and conditions, refund policy, and privacy
              policy
            </label>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full gradient-primary text-primary-foreground"
            disabled={loading || !formData.agreeTerms}
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>Complete Enrollment - ${coursePrice}</>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            30-day money-back guarantee • Lifetime access
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EnrollmentModal;
