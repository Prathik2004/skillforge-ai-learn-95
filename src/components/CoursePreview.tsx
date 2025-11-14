import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Play, Clock } from "lucide-react";
import { useState, useRef } from "react";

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
  previewVideoUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
}: CoursePreviewProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeChapter, setActiveChapter] = useState<number>(0);

  const chapters = [
    { title: "Introduction", time: 0, description: "Welcome and course overview" },
    { title: "Course Overview", time: 60, description: "What you'll learn in this course" },
    { title: "Learning Objectives", time: 120, description: "Key skills and outcomes" },
    { title: "Demo Lesson", time: 180, description: "Sample lesson walkthrough" },
    { title: "Course Structure", time: 240, description: "How the course is organized" },
    { title: "Getting Started", time: 300, description: "Next steps after enrollment" },
  ];

  const handleChapterClick = (time: number, index: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      videoRef.current.play();
      setActiveChapter(index);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Course Preview: {courseTitle}</DialogTitle>
        </DialogHeader>
        <div className="grid lg:grid-cols-3 gap-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
          <div className="lg:col-span-2 space-y-4">
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                controls
                className="w-full h-full"
                src={previewVideoUrl}
              >
                Your browser does not support the video tag.
              </video>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Course Preview Summary</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                This preview gives you a comprehensive introduction to the course structure and learning methodology. 
                You'll discover the teaching approach, understand the course objectives, and see how lessons are 
                organized to maximize your learning outcomes.
              </p>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-4">
            <div className="sticky top-0">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Video Chapters
              </h3>
              <div className="space-y-2">
                {chapters.map((chapter, index) => (
                  <button
                    key={index}
                    onClick={() => handleChapterClick(chapter.time, index)}
                    className={`w-full text-left p-3 rounded-lg border transition-all hover:border-primary hover:bg-primary/5 ${
                      activeChapter === index ? "border-primary bg-primary/10" : "border-border"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{chapter.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{chapter.description}</p>
                      </div>
                      <span className="text-xs text-primary font-mono whitespace-nowrap flex-shrink-0">
                        {formatTime(chapter.time)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h4 className="font-semibold text-sm mb-2">📚 Full Course Access</h4>
                <p className="text-xs text-muted-foreground">
                  Enroll now to unlock all video lessons, quizzes, assignments, certificates, 
                  and lifetime access to course materials with free updates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
