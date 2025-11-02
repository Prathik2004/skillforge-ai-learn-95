import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, GripVertical, Loader2 } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  duration: number | null;
  order_index: number;
  is_preview: boolean;
}

interface LessonManagerProps {
  courseId: string;
}

const LessonManager = ({ courseId }: LessonManagerProps) => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newLesson, setNewLesson] = useState({
    title: "",
    description: "",
    video_url: "",
    duration: "",
    is_preview: false,
  });

  useEffect(() => {
    fetchLessons();
  }, [courseId]);

  const fetchLessons = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("course_lessons")
        .select("*")
        .eq("course_id", courseId)
        .order("order_index", { ascending: true });

      if (error) throw error;
      setLessons(data || []);
    } catch (error: any) {
      console.error("Error fetching lessons:", error);
      toast.error("Failed to load lessons");
    } finally {
      setLoading(false);
    }
  };

  const handleAddLesson = async () => {
    if (!newLesson.title.trim()) {
      toast.error("Please enter a lesson title");
      return;
    }

    setAdding(true);
    try {
      const { error } = await supabase.from("course_lessons").insert({
        course_id: courseId,
        title: newLesson.title,
        description: newLesson.description || null,
        video_url: newLesson.video_url || null,
        duration: newLesson.duration ? parseInt(newLesson.duration) : null,
        is_preview: newLesson.is_preview,
        order_index: lessons.length,
      });

      if (error) throw error;

      toast.success("Lesson added successfully");
      setNewLesson({
        title: "",
        description: "",
        video_url: "",
        duration: "",
        is_preview: false,
      });
      fetchLessons();
    } catch (error: any) {
      console.error("Error adding lesson:", error);
      toast.error("Failed to add lesson");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm("Delete this lesson?")) return;

    try {
      const { error } = await supabase
        .from("course_lessons")
        .delete()
        .eq("id", lessonId);

      if (error) throw error;

      toast.success("Lesson deleted");
      fetchLessons();
    } catch (error: any) {
      console.error("Error deleting lesson:", error);
      toast.error("Failed to delete lesson");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">Course Lessons</h3>

      {/* Existing Lessons */}
      <div className="space-y-2">
        {lessons.map((lesson, index) => (
          <Card key={lesson.id} className="p-4">
            <div className="flex items-start gap-3">
              <GripVertical className="h-5 w-5 text-muted-foreground mt-1" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-muted-foreground">
                    Lesson {index + 1}
                  </span>
                  {lesson.is_preview && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                      Preview
                    </span>
                  )}
                </div>
                <h4 className="font-semibold">{lesson.title}</h4>
                {lesson.description && (
                  <p className="text-sm text-muted-foreground mt-1">{lesson.description}</p>
                )}
                {lesson.duration && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Duration: {Math.floor(lesson.duration / 60)}:{String(lesson.duration % 60).padStart(2, '0')}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteLesson(lesson.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Add New Lesson */}
      <Card className="p-4 bg-muted/50">
        <h4 className="font-semibold mb-4">Add New Lesson</h4>
        <div className="space-y-3">
          <div>
            <Label htmlFor="lesson-title">Title *</Label>
            <Input
              id="lesson-title"
              value={newLesson.title}
              onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
              placeholder="Lesson title"
            />
          </div>
          <div>
            <Label htmlFor="lesson-description">Description</Label>
            <Textarea
              id="lesson-description"
              value={newLesson.description}
              onChange={(e) => setNewLesson({ ...newLesson, description: e.target.value })}
              placeholder="Lesson description"
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="lesson-video">Video URL</Label>
              <Input
                id="lesson-video"
                value={newLesson.video_url}
                onChange={(e) => setNewLesson({ ...newLesson, video_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div>
              <Label htmlFor="lesson-duration">Duration (seconds)</Label>
              <Input
                id="lesson-duration"
                type="number"
                value={newLesson.duration}
                onChange={(e) => setNewLesson({ ...newLesson, duration: e.target.value })}
                placeholder="600"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="lesson-preview"
              checked={newLesson.is_preview}
              onCheckedChange={(checked) => setNewLesson({ ...newLesson, is_preview: checked })}
            />
            <Label htmlFor="lesson-preview">Allow as free preview</Label>
          </div>
          <Button
            onClick={handleAddLesson}
            disabled={adding}
            className="w-full gradient-primary text-primary-foreground"
          >
            {adding ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Add Lesson
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default LessonManager;
