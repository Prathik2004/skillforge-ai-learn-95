import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Users, DollarSign, TrendingUp, Loader2, Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import CourseCreationForm from "@/components/CourseCreationForm";
import CourseManagement from "@/components/CourseManagement";
import StudentAnalytics from "@/components/StudentAnalytics";

const InstructorDashboard = () => {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalEarnings: 0,
    averageRating: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [showCourseForm, setShowCourseForm] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate("/auth");
      } else if (userRole !== "instructor" && userRole !== "admin") {
        toast.error("Access denied. Instructor privileges required.");
        navigate("/dashboard");
      }
    }
  }, [user, userRole, loading, navigate]);

  useEffect(() => {
    if (user && (userRole === "instructor" || userRole === "admin")) {
      fetchStats();
    }
  }, [user, userRole]);

  const fetchStats = async () => {
    try {
      setLoadingStats(true);

      // Fetch instructor's courses
      const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("id, rating")
        .eq("instructor_id", user?.id);

      if (coursesError) throw coursesError;

      const courseIds = courses?.map((c) => c.id) || [];

      // Fetch total students (enrollments)
      let totalStudents = 0;
      if (courseIds.length > 0) {
        const { count, error: enrollmentsError } = await supabase
          .from("enrollments")
          .select("*", { count: "exact", head: true })
          .in("course_id", courseIds);

        if (enrollmentsError) throw enrollmentsError;
        totalStudents = count || 0;
      }

      // Fetch total earnings
      const { data: earnings, error: earningsError } = await supabase
        .from("instructor_earnings")
        .select("amount")
        .eq("instructor_id", user?.id);

      if (earningsError) throw earningsError;

      const totalEarnings = earnings?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;

      // Calculate average rating
      const ratings = courses?.filter((c) => c.rating).map((c) => Number(c.rating)) || [];
      const averageRating = ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
        : 0;

      setStats({
        totalCourses: courses?.length || 0,
        totalStudents,
        totalEarnings,
        averageRating: Math.round(averageRating * 10) / 10,
      });
    } catch (error: any) {
      console.error("Error fetching stats:", error);
      toast.error("Failed to load instructor statistics");
    } finally {
      setLoadingStats(false);
    }
  };

  if (loading || loadingStats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || (userRole !== "instructor" && userRole !== "admin")) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Instructor Dashboard</h1>
              <p className="text-lg text-muted-foreground">Manage your courses and students</p>
            </div>
            <Button
              onClick={() => setShowCourseForm(true)}
              className="gradient-primary text-primary-foreground"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Course
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg gradient-primary">
                  <BookOpen className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalCourses}</p>
                  <p className="text-sm text-muted-foreground">Total Courses</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-secondary">
                  <Users className="h-6 w-6 text-secondary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalStudents}</p>
                  <p className="text-sm text-muted-foreground">Total Students</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-success">
                  <DollarSign className="h-6 w-6 text-success-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">Total Earnings</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-warning">
                  <TrendingUp className="h-6 w-6 text-warning-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.averageRating}</p>
                  <p className="text-sm text-muted-foreground">Avg. Rating</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs defaultValue="courses" className="space-y-6">
            <TabsList>
              <TabsTrigger value="courses">My Courses</TabsTrigger>
              <TabsTrigger value="students">Students</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="courses">
              <CourseManagement onRefresh={fetchStats} />
            </TabsContent>

            <TabsContent value="students">
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Student Management</h2>
                <p className="text-muted-foreground">
                  View and manage students enrolled in your courses
                </p>
              </Card>
            </TabsContent>

            <TabsContent value="analytics">
              <StudentAnalytics instructorId={user.id} />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {showCourseForm && (
        <CourseCreationForm
          open={showCourseForm}
          onClose={() => setShowCourseForm(false)}
          onSuccess={() => {
            setShowCourseForm(false);
            fetchStats();
          }}
        />
      )}

      <Footer />
    </div>
  );
};

export default InstructorDashboard;
