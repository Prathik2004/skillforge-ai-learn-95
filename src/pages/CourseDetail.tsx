import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EnrollmentModal from "@/components/EnrollmentModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Play, Clock, Users, Star, Award, CheckCircle2, 
  Globe, Smartphone, FileText, Download, Loader2, BookOpen, MessageSquare
} from "lucide-react";
import WishlistButton from "@/components/WishlistButton";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { CourseReviews } from "@/components/CourseReviews";
import { QuizPlayer } from "@/components/QuizPlayer";
import { Certificate } from "@/components/Certificate";
import { CoursePreview } from "@/components/CoursePreview";
import { useToast } from "@/hooks/use-toast";

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const [enrollmentModalOpen, setEnrollmentModalOpen] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Handle payment success and verify payment
  useEffect(() => {
    const handlePaymentSuccess = async () => {
      const paymentStatus = searchParams.get("payment");
      const sessionId = searchParams.get("session_id");
      
      if (paymentStatus === "success" && sessionId && user && id) {
        try {
          const { error } = await supabase.functions.invoke("verify-payment", {
            body: { sessionId },
          });

          if (error) throw error;

          toast({
            title: "Payment Successful! 🎉",
            description: "Welcome to the course. Let's start learning!",
          });

          // Refresh enrollment status
          const { data } = await supabase
            .from("enrollments")
            .select("id")
            .eq("user_id", user.id)
            .eq("course_id", id)
            .maybeSingle();

          setIsEnrolled(!!data);

          // Clean up URL
          searchParams.delete("payment");
          searchParams.delete("session_id");
          setSearchParams(searchParams);
        } catch (error: any) {
          console.error("Payment verification error:", error);
          toast({
            title: "Verification Error",
            description: "Please contact support if you were charged.",
            variant: "destructive",
          });
        }
      } else if (paymentStatus === "canceled") {
        toast({
          title: "Payment Canceled",
          description: "Your payment was canceled. You can try again anytime.",
          variant: "destructive",
        });
        
        // Clean up URL
        searchParams.delete("payment");
        setSearchParams(searchParams);
      }
    };

    handlePaymentSuccess();
  }, [searchParams, user, id, toast, setSearchParams]);

  useEffect(() => {
    const checkEnrollment = async () => {
      if (!user || !id) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await supabase
          .from("enrollments")
          .select("id")
          .eq("user_id", user.id)
          .eq("course_id", id)
          .maybeSingle();

        setIsEnrolled(!!data);
      } catch (error) {
        console.error("Error checking enrollment:", error);
      } finally {
        setLoading(false);
      }
    };

    checkEnrollment();
  }, [user, id]);

  const handleEnrollClick = () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    setEnrollmentModalOpen(true);
  };

  // Fetch course data from database
  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  
  useEffect(() => {
    const fetchCourseData = async () => {
      if (!id) return;
      
      const { data: courseData } = await supabase
        .from("courses")
        .select("*")
        .eq("id", id)
        .single();
      
      const { data: lessonData } = await supabase
        .from("course_lessons")
        .select("*")
        .eq("course_id", id)
        .order("order_index", { ascending: true });
      
      setCourse(courseData);
      setLessons(lessonData || []);
    };

    fetchCourseData();
  }, [id]);

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Mock course data - in production, this would be fetched from API
  const courseDetails = {
    id: Number(id),
    title: "Complete Web Development Bootcamp 2024",
    instructor: "Dr. Angela Yu",
    instructorImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&h=600&fit=crop",
    description: "Master web development from scratch with HTML, CSS, JavaScript, React, Node.js, and more. Build real-world projects and become a full-stack developer.",
    duration: "52h",
    students: 12450,
    rating: 4.9,
    reviews: 3240,
    price: 89.99,
    category: "Web Development",
    level: "Beginner",
    language: "English",
    lastUpdated: "January 2024",
    whatYouWillLearn: [
      "Build 16 web development projects for your portfolio",
      "Master frontend and backend web development",
      "Learn React, Node.js, Express, MongoDB",
      "Create responsive websites with modern CSS",
      "Deploy your applications to the cloud",
      "Work with APIs and databases",
    ],
    curriculum: [
      {
        section: "Introduction to Web Development",
        lectures: 8,
        duration: "1h 30m",
        lessons: [
          "Course Introduction",
          "How the Internet Works",
          "Setting Up Your Development Environment",
        ],
      },
      {
        section: "HTML & CSS Fundamentals",
        lectures: 15,
        duration: "4h 20m",
        lessons: [
          "HTML Basics",
          "CSS Styling",
          "Flexbox & Grid",
          "Responsive Design",
        ],
      },
      {
        section: "JavaScript Essentials",
        lectures: 22,
        duration: "6h 45m",
        lessons: [
          "Variables and Data Types",
          "Functions and Scope",
          "DOM Manipulation",
          "Async JavaScript",
        ],
      },
      {
        section: "React Development",
        lectures: 28,
        duration: "8h 30m",
        lessons: [
          "React Fundamentals",
          "Components and Props",
          "State Management",
          "React Hooks",
        ],
      },
    ],
    requirements: [
      "No programming experience needed",
      "A computer with internet connection",
      "Enthusiasm to learn web development",
    ],
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-8 bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Content */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex gap-2 mb-4">
                <Badge className="gradient-primary text-primary-foreground">{course.category}</Badge>
                <Badge variant="secondary">{course.level}</Badge>
              </div>

              <h1 className="text-4xl lg:text-5xl font-bold">{course.title}</h1>
              
              <p className="text-lg text-muted-foreground">{course.description}</p>

              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 text-primary fill-primary" />
                  <span className="font-semibold">{course.rating || 0}</span>
                  <span className="text-muted-foreground">(0 reviews)</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Users className="h-5 w-5" />
                  <span>{course.total_students?.toLocaleString() || 0} students</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-5 w-5" />
                  <span>{course.duration || "N/A"} total</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <img
                  src={courseDetails.instructorImage}
                  alt={courseDetails.instructor}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <p className="text-sm text-muted-foreground">Created by</p>
                  <p className="font-semibold">{courseDetails.instructor}</p>
                </div>
              </div>
            </div>

            {/* Right Card - Enrollment */}
            <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24 space-y-6 border-2 border-primary/20 shadow-xl shadow-primary/10">
              <div className="relative rounded-lg overflow-hidden">
                <img
                  src={courseDetails.thumbnail}
                  alt={courseDetails.title}
                  className="w-full h-48 object-cover"
                />
                  <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center">
                    <Button 
                      size="lg" 
                      className="gradient-primary text-primary-foreground"
                      onClick={() => setPreviewOpen(true)}
                    >
                      <Play className="h-6 w-6 mr-2" />
                      Preview Course
                    </Button>
                  </div>
                </div>

              <div>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-4xl font-bold text-primary">${courseDetails.price}</span>
                  <span className="text-muted-foreground line-through">$199.99</span>
                </div>
                  
                  {loading ? (
                    <Button size="lg" className="w-full" disabled>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Loading...
                    </Button>
                  ) : isEnrolled ? (
                    <>
                      <Button 
                        size="lg" 
                        className="w-full gradient-primary text-primary-foreground"
                        onClick={() => navigate("/dashboard")}
                      >
                        <Play className="mr-2 h-5 w-5" />
                        Continue Learning
                      </Button>
                      <div className="flex gap-2 mt-2">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => navigate(`/discussions/${id}`)}
                        >
                          <MessageSquare className="mr-2 h-4 w-4" />
                          Discussions
                        </Button>
                        <WishlistButton courseId={id!} />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        <Button 
                          size="lg" 
                          className="flex-1 gradient-primary text-primary-foreground hover:opacity-90 transition-smooth"
                          onClick={handleEnrollClick}
                        >
                          Enroll Now
                        </Button>
                        <WishlistButton courseId={id!} />
                      </div>
                      <Button
                        variant="outline"
                        className="w-full mt-2"
                        onClick={() => navigate(`/discussions/${id}`)}
                      >
                        <MessageSquare className="mr-2 h-4 w-4" />
                        View Discussions
                      </Button>
                    </>
                  )}
                  
                  <p className="text-center text-sm text-muted-foreground mt-2">
                    30-day money-back guarantee
                  </p>
                </div>

              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{courseDetails.duration} on-demand video</span>
                </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span>16 coding exercises</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Download className="h-4 w-4 text-muted-foreground" />
                    <span>Downloadable resources</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Smartphone className="h-4 w-4 text-muted-foreground" />
                    <span>Access on mobile and TV</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    <span>Certificate of completion</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <span>Lifetime access</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Course Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="lg:w-2/3">
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                <TabsTrigger value="quiz">Quiz</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
                <TabsTrigger value="certificate">Certificate</TabsTrigger>
                <TabsTrigger value="instructor">Instructor</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">What you'll learn</h2>
                  <div className="grid md:grid-cols-2 gap-3">
                    {courseDetails.whatYouWillLearn.map((item, index) => (
                      <div key={index} className="flex gap-2">
                        <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Requirements</h2>
                  <ul className="space-y-2">
                    {courseDetails.requirements.map((req, index) => (
                      <li key={index} className="flex gap-2">
                        <span className="text-muted-foreground">•</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </TabsContent>

              <TabsContent value="curriculum" className="space-y-4">
                {lessons.length === 0 ? (
                  <Card className="p-8 text-center">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-bold mb-2">No lessons yet</h3>
                    <p className="text-muted-foreground">
                      The instructor is still preparing the course content.
                    </p>
                  </Card>
                ) : (
                  <Card className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold mb-1">Course Content</h3>
                        <p className="text-sm text-muted-foreground">
                          {lessons.length} lessons
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {lessons.map((lesson, index) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <Play className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <span className="font-medium">{lesson.title}</span>
                              {lesson.description && (
                                <p className="text-sm text-muted-foreground">{lesson.description}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {lesson.is_preview && (
                              <Badge variant="secondary" className="text-xs">Preview</Badge>
                            )}
                            {lesson.duration && (
                              <span className="text-sm text-muted-foreground">
                                {Math.floor(lesson.duration / 60)}:{String(lesson.duration % 60).padStart(2, '0')}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="quiz">
                <QuizPlayer courseId={id!} />
              </TabsContent>

              <TabsContent value="reviews">
                <CourseReviews courseId={id!} />
              </TabsContent>

              <TabsContent value="certificate">
                <Certificate courseId={id!} courseTitle={course.title} />
              </TabsContent>

              <TabsContent value="instructor">
                <Card className="p-6">
                  <div className="flex gap-6 mb-6">
                    <img
                      src={courseDetails.instructorImage}
                      alt={courseDetails.instructor}
                      className="w-24 h-24 rounded-full"
                    />
                    <div>
                      <h2 className="text-2xl font-bold mb-2">{courseDetails.instructor}</h2>
                      <p className="text-muted-foreground mb-3">
                        Lead Instructor, Developer
                      </p>
                      <div className="flex gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-primary fill-primary" />
                          <span>4.9 Instructor Rating</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>50K+ Students</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground">
                    Dr. Angela Yu is a renowned educator and developer with over 10 years of experience
                    teaching programming to thousands of students worldwide. She holds a Ph.D. in Computer
                    Science and has worked with leading tech companies before dedicating her career to education.
                  </p>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      <Footer />
      
      {/* Enrollment Modal */}
      {user && (
        <EnrollmentModal
          open={enrollmentModalOpen}
          onOpenChange={setEnrollmentModalOpen}
          courseId={id!}
          courseTitle={courseDetails.title}
          coursePrice={courseDetails.price}
          userId={user.id}
        />
      )}
      
      {/* Course Preview Modal */}
      <CoursePreview
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        courseTitle={course.title}
      />
    </div>
  );
};

export default CourseDetail;
