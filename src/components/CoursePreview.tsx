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
  previewVideoUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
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
          <h3 className="font-semibold text-lg">What you'll learn:</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Introduction to the course structure</li>
            <li>• Overview of key concepts</li>
            <li>• Sample lesson from the curriculum</li>
          </ul>
          <p className="text-sm text-muted-foreground">
            This is a free preview. Enroll to access the full course content.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
