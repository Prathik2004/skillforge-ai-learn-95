import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Edit, Trash2, Users, Star, Loader2, Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import LessonManager from "./LessonManager";

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string | null;
  category: string;
  level: string;
  price: number;
  rating: number | null;
  total_students: number | null;
}

interface CourseManagementProps {
  onRefresh: () => void;
}

const CourseManagement = ({ onRefresh }: CourseManagementProps) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);

  useEffect(() => {
    fetchCourses();
  }, [user]);

  const fetchCourses = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("instructor_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCourses(data || []);
    } catch (error: any) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (courseId: string) => {
    if (!confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
      return;
    }

    try {
      const { error } = await supabase
        .from("courses")
        .delete()
        .eq("id", courseId);

      if (error) throw error;

      toast.success("Course deleted successfully");
      fetchCourses();
      onRefresh();
    } catch (error: any) {
      console.error("Error deleting course:", error);
      toast.error("Failed to delete course");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <Card className="p-8 text-center">
        <h3 className="text-xl font-bold mb-2">No courses yet</h3>
        <p className="text-muted-foreground mb-6">
          Create your first course to start teaching!
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {courses.map((course) => (
        <Card key={course.id} className="overflow-hidden">
          <div className="grid md:grid-cols-5 gap-0">
            <div className="md:col-span-1">
              <img
                src={course.thumbnail_url || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=200&fit=crop"}
                alt={course.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-4 p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.description}
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedCourse(selectedCourse === course.id ? null : course.id)}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Lessons
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(course.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 items-center text-sm">
                <Badge variant="secondary">{course.category}</Badge>
                <Badge variant="outline">{course.level}</Badge>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {course.total_students || 0} students
                </span>
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-primary text-primary" />
                  {course.rating || "No ratings"}
                </span>
                <span className="font-bold text-lg ml-auto text-primary">
                  ${course.price}
                </span>
              </div>

              {selectedCourse === course.id && (
                <div className="mt-6 pt-6 border-t">
                  <LessonManager courseId={course.id} />
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default CourseManagement;
