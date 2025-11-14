import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

interface CoursePreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseTitle: string;
  previewVideoUrl?: string;
}

export const CoursePreview = ({
  open,
  onOpenChange,
  courseTitle,
  previewVideoUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
}: CoursePreviewProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Course Preview: {courseTitle}</DialogTitle>
        </DialogHeader>
        <div className="aspect-video bg-black rounded-lg overflow-hidden">
          <video
            controls
            className="w-full h-full"
            src={previewVideoUrl}
          >
            Your browser does not support the video tag.
          </video>
        </div>
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Course Preview Summary</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This preview gives you a comprehensive introduction to the course structure and learning methodology. 
            You'll discover the teaching approach, understand the course objectives, and see how lessons are 
            organized to maximize your learning outcomes.
          </p>
          <h4 className="font-semibold">What you'll learn in this course:</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Complete overview of fundamental concepts and advanced techniques</li>
            <li>• Hands-on practical exercises and real-world project implementations</li>
            <li>• Best practices and industry-standard methodologies</li>
            <li>• Problem-solving strategies used by professionals</li>
            <li>• Access to downloadable resources and code examples</li>
          </ul>
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm font-semibold mb-2">📚 Full Course Access Includes:</p>
            <p className="text-sm text-muted-foreground">
              Enroll now to unlock all video lessons, quizzes, assignments, certificates, 
              and lifetime access to course materials with free updates.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
