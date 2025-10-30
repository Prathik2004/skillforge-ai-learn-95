import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Play, Star, Users } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Gradient Background */}
      <div className="absolute inset-0 gradient-hero opacity-10"></div>
      
      {/* Animated Blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="container mx-auto px-4 z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/50 border border-primary/20">
              <Star className="h-4 w-4 text-primary fill-primary" />
              <span className="text-sm font-medium text-accent-foreground">
                Trusted by 50,000+ learners
              </span>
            </div>

            <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
              Master New Skills{" "}
              <span className="bg-gradient-to-r from-primary via-secondary to-primary-light bg-clip-text text-transparent">
                With AI-Powered Learning
              </span>
            </h1>

            <p className="text-lg lg:text-xl text-muted-foreground max-w-2xl">
              Transform your career with expert-led courses, interactive quizzes, 
              and personalized learning paths powered by artificial intelligence.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/courses">
                <Button size="lg" className="gradient-primary text-primary-foreground hover:opacity-90 transition-smooth text-lg px-8 h-14 shadow-lg shadow-primary/25">
                  Explore Courses
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-lg px-8 h-14 border-2">
                <Play className="h-5 w-5 mr-2" />
                Watch Demo
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 pt-4">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">50K+</p>
                  <p className="text-sm text-muted-foreground">Active Students</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">500+</p>
                  <p className="text-sm text-muted-foreground">Courses</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary fill-primary" />
                <div>
                  <p className="text-2xl font-bold">4.9/5</p>
                  <p className="text-sm text-muted-foreground">Average Rating</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Hero Image */}
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-primary/20 border border-primary/10">
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                alt="Students learning together"
                className="w-full h-auto"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent"></div>
              
              {/* Floating Card */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-card/95 backdrop-blur-sm border border-border shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg gradient-primary">
                    <Play className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Web Development Bootcamp</p>
                    <p className="text-sm text-muted-foreground">12,450 students enrolled</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">4.9</p>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 text-primary fill-primary" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute -top-6 -right-6 w-32 h-32 border-4 border-primary/30 rounded-full"></div>
            <div className="absolute -bottom-6 -left-6 w-24 h-24 border-4 border-secondary/30 rounded-full"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

const BookOpen = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);
