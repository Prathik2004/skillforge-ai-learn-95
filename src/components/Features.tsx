import { Brain, Video, Award, TrendingUp, Users, Shield } from "lucide-react";
import { Card } from "@/components/ui/card";

const FEATURES = [
  {
    icon: Brain,
    title: "AI-Powered Learning",
    description: "Get personalized course recommendations based on your learning patterns and goals.",
    gradient: "from-primary to-primary-light",
  },
  {
    icon: Video,
    title: "HD Video Lectures",
    description: "Learn from expert instructors with high-quality video content and interactive materials.",
    gradient: "from-secondary to-primary",
  },
  {
    icon: Award,
    title: "Certificates",
    description: "Earn verified certificates upon course completion to boost your career.",
    gradient: "from-primary-light to-secondary",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description: "Monitor your learning journey with detailed analytics and progress reports.",
    gradient: "from-primary to-secondary",
  },
  {
    icon: Users,
    title: "Community Support",
    description: "Join a vibrant community of learners and get help from peers and instructors.",
    gradient: "from-secondary to-primary-light",
  },
  {
    icon: Shield,
    title: "Lifetime Access",
    description: "Once enrolled, access your courses anytime, anywhere, on any device.",
    gradient: "from-primary-light to-primary",
  },
];

const Features = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Why Choose SkillForge?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience the future of online learning with our cutting-edge platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={index}
                className="p-6 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 border-border hover:border-primary/50 group"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} p-3 mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  <Icon className="w-full h-full text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-smooth">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
