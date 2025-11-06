import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Clock, Award, TrendingUp, BookOpen, Loader2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useCourseRecommendations } from "@/hooks/useCourseRecommendations";
import { GraduationCap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Dashboard = () => {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const { recommendations, loading: aiLoading } = useCourseRecommendations(user?.id);
  const [activeTab, setActiveTab] = useState("courses");
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchEnrollments = async () => {
      if (!user) return;
      
      try {
        const { data: enrollments } = await supabase
          .from("enrollments")
          .select(`
            *,
            courses (
              id,
              title,
              thumbnail_url,
              duration
            )
          `)
          .eq("user_id", user.id);

        if (enrollments) {
          setEnrolledCourses(enrollments.map((e: any) => ({
            id: e.courses.id,
            title: e.courses.title,
            thumbnail: e.courses.thumbnail_url || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=300&fit=crop",
            progress: e.progress || 0,
            totalLessons: e.total_lessons || 0,
            completedLessons: e.completed_lessons || 0,
            lastWatched: e.last_watched || "Continue learning",
          })));
        }
      } catch (error) {
        console.error("Error fetching enrollments:", error);
      } finally {
        setDataLoading(false);
      }
    };

    fetchEnrollments();
  }, [user]);

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  Welcome back{user.email ? `, ${user.email.split('@')[0]}` : ''}!
                </h1>
                <p className="text-lg text-muted-foreground">Continue your learning journey</p>
              </div>
              {(userRole === "instructor" || userRole === "admin") && (
                <Link to="/instructor">
                  <Button className="gradient-primary text-primary-foreground">
                    <GraduationCap className="h-4 w-4 mr-2" />
                    Instructor Dashboard
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg gradient-primary">
                  <BookOpen className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{enrolledCourses.length}</p>
                  <p className="text-sm text-muted-foreground">Courses Enrolled</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-secondary">
                  <Clock className="h-6 w-6 text-secondary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">24h</p>
                  <p className="text-sm text-muted-foreground">Learning Time</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-success">
                  <Award className="h-6 w-6 text-success-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">3</p>
                  <p className="text-sm text-muted-foreground">Certificates</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-warning">
                  <TrendingUp className="h-6 w-6 text-warning-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">89%</p>
                  <p className="text-sm text-muted-foreground">Avg. Score</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList>
              <TabsTrigger value="courses">My Courses</TabsTrigger>
              <TabsTrigger value="recommended">
                <Sparkles className="h-4 w-4 mr-2" />
                AI Recommended
              </TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
            </TabsList>

            <TabsContent value="courses" className="space-y-6">
              {enrolledCourses.length === 0 ? (
                <Card className="p-8 text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-bold mb-2">No courses yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Start your learning journey by enrolling in a course!
                  </p>
                  <Link to="/courses">
                    <Button className="gradient-primary text-primary-foreground">
                      Browse Courses
                    </Button>
                  </Link>
                </Card>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {enrolledCourses.map((course) => (
                  <Card key={course.id} className="overflow-hidden">
                    <div className="grid md:grid-cols-5 gap-0">
                      <div className="md:col-span-2">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="md:col-span-3 p-6 space-y-4">
                        <div>
                          <h3 className="font-bold text-lg mb-2">{course.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            Last watched: {course.lastWatched}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-semibold">{course.progress}%</span>
                          </div>
                          <Progress value={course.progress} className="h-2" />
                          <p className="text-xs text-muted-foreground">
                            {course.completedLessons} of {course.totalLessons} lessons completed
                          </p>
                        </div>

                        <Link to={`/course/${course.id}`}>
                          <Button className="w-full gradient-primary text-primary-foreground">
                            <Play className="h-4 w-4 mr-2" />
                            Continue Learning
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="recommended" className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold">AI-Powered Recommendations</h2>
                </div>
                <p className="text-muted-foreground mb-6">
                  Personalized course suggestions based on your learning patterns and progress
                </p>
              </div>

              {aiLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center space-y-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                    <p className="text-muted-foreground">AI is analyzing your learning journey...</p>
                  </div>
                </div>
              ) : recommendations.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recommendations.map((course: any) => (
                    <Card key={course.id} className="overflow-hidden border-primary/20">
                      <img
                        src={course.thumbnail_url || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=200&fit=crop"}
                        alt={course.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <h3 className="font-bold text-lg mb-2">{course.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {course.description}
                            </p>
                          </div>
                          <Sparkles className="h-5 w-5 text-primary flex-shrink-0" />
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm">
                          <span className="px-2 py-1 rounded-md bg-primary/10 text-primary">
                            {course.category}
                          </span>
                          <span className="text-muted-foreground">{course.level}</span>
                          {course.rating && (
                            <span className="flex items-center gap-1">
                              <TrendingUp className="h-4 w-4 text-primary" />
                              {course.rating}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <Link to={`/course/${course.id}`} className="flex-1">
                            <Button variant="outline" className="w-full hover:gradient-primary hover:text-primary-foreground transition-all">
                              View Course
                            </Button>
                          </Link>
                          <span className="text-xl font-bold text-primary">
                            ${course.price || 0}
                          </span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-bold mb-2">No recommendations yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Enroll in some courses to get personalized AI recommendations!
                  </p>
                  <Link to="/courses">
                    <Button className="gradient-primary text-primary-foreground">
                      Browse Courses
                    </Button>
                  </Link>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="achievements">
              <Card className="p-8 text-center">
                <Award className="h-16 w-16 mx-auto mb-4 text-primary" />
                <h2 className="text-2xl font-bold mb-2">Your Achievements</h2>
                <p className="text-muted-foreground mb-6">
                  Certificates and badges coming soon as you complete courses!
                </p>
                <Link to="/courses">
                  <Button className="gradient-primary text-primary-foreground">
                    Browse Courses
                  </Button>
                </Link>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Dashboard;
