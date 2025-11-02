import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Loader2 } from "lucide-react";

interface StudentAnalyticsProps {
  instructorId: string;
}

const StudentAnalytics = ({ instructorId }: StudentAnalyticsProps) => {
  const [loading, setLoading] = useState(true);
  const [enrollmentData, setEnrollmentData] = useState<any[]>([]);
  const [coursePerformance, setCoursePerformance] = useState<any[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, [instructorId]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      // Fetch instructor's courses
      const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("id, title")
        .eq("instructor_id", instructorId);

      if (coursesError) throw coursesError;

      const courseIds = courses?.map((c) => c.id) || [];

      if (courseIds.length === 0) {
        setLoading(false);
        return;
      }

      // Fetch enrollments per course
      const performanceData = await Promise.all(
        courses.map(async (course) => {
          const { count: enrollmentCount } = await supabase
            .from("enrollments")
            .select("*", { count: "exact", head: true })
            .eq("course_id", course.id);

          const { data: enrollments } = await supabase
            .from("enrollments")
            .select("progress")
            .eq("course_id", course.id);

          const avgProgress = enrollments && enrollments.length > 0
            ? enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length
            : 0;

          return {
            name: course.title.substring(0, 20) + (course.title.length > 20 ? "..." : ""),
            students: enrollmentCount || 0,
            progress: Math.round(avgProgress),
          };
        })
      );

      setCoursePerformance(performanceData);

      // Fetch enrollment trends (last 6 months)
      const monthlyData = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1).toISOString();
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString();

        const { count } = await supabase
          .from("enrollments")
          .select("*", { count: "exact", head: true })
          .in("course_id", courseIds)
          .gte("enrolled_at", monthStart)
          .lte("enrolled_at", monthEnd);

        monthlyData.push({
          month: date.toLocaleDateString("en-US", { month: "short" }),
          enrollments: count || 0,
        });
      }

      setEnrollmentData(monthlyData);
    } catch (error: any) {
      console.error("Error fetching analytics:", error);
      toast.error("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-xl font-bold mb-4">Enrollment Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={enrollmentData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="enrollments" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6">
        <h3 className="text-xl font-bold mb-4">Course Performance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={coursePerformance}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="students" fill="hsl(var(--primary))" name="Students" />
            <Bar dataKey="progress" fill="hsl(var(--secondary))" name="Avg Progress %" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};

export default StudentAnalytics;
