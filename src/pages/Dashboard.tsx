import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Clock, Award, TrendingUp, BookOpen, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const Dashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const enrolledCourses = [
    {
      id: 1,
      title: "Complete Web Development Bootcamp 2024",
      thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=300&fit=crop",
      progress: 45,
      totalLessons: 156,
      completedLessons: 70,
      lastWatched: "Introduction to React Hooks",
    },
    {
      id: 2,
      title: "Python for Data Science and Machine Learning",
      thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=300&fit=crop",
      progress: 23,
      totalLessons: 142,
      completedLessons: 33,
      lastWatched: "Pandas DataFrames",
    },
  ];

  const recommendedCourses = [
    {
      id: 4,
      title: "React & TypeScript - The Complete Guide",
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=300&fit=crop",
      reason: "Based on your Web Development progress",
    },
    {
      id: 7,
      title: "AWS Certified Solutions Architect",
      thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop",
      reason: "Popular in your field",
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">
              Welcome back{user.email ? `, ${user.email.split('@')[0]}` : ''}!
            </h1>
            <p className="text-lg text-muted-foreground">Continue your learning journey</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg gradient-primary">
                  <BookOpen className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">2</p>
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
          <Tabs defaultValue="courses" className="space-y-6">
            <TabsList>
              <TabsTrigger value="courses">My Courses</TabsTrigger>
              <TabsTrigger value="recommended">Recommended</TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
            </TabsList>

            <TabsContent value="courses" className="space-y-6">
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
            </TabsContent>

            <TabsContent value="recommended" className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-4">AI-Powered Recommendations</h2>
                <p className="text-muted-foreground mb-6">
                  Based on your learning patterns and interests, we recommend these courses
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recommendedCourses.map((course) => (
                  <Card key={course.id} className="overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-6 space-y-4">
                      <div>
                        <h3 className="font-bold text-lg mb-2">{course.title}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <TrendingUp className="h-4 w-4" />
                          {course.reason}
                        </p>
                      </div>
                      <Link to={`/course/${course.id}`}>
                        <Button variant="outline" className="w-full hover:gradient-primary hover:text-primary-foreground transition-all">
                          View Course
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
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
