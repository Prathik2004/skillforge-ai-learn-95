import CourseCard from "./CourseCard";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const SAMPLE_COURSES = [
  {
    id: 1,
    title: "Complete Web Development Bootcamp 2024",
    instructor: "Dr. Angela Yu",
    thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=300&fit=crop",
    duration: "52h",
    students: 12450,
    rating: 4.9,
    price: 89.99,
    category: "Web Development",
    level: "Beginner",
  },
  {
    id: 2,
    title: "Python for Data Science and Machine Learning",
    instructor: "Jose Portilla",
    thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=300&fit=crop",
    duration: "42h",
    students: 8920,
    rating: 4.8,
    price: 79.99,
    category: "Data Science",
    level: "Intermediate",
  },
  {
    id: 3,
    title: "UI/UX Design Fundamentals with Figma",
    instructor: "Sarah Johnson",
    thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop",
    duration: "28h",
    students: 6540,
    rating: 4.9,
    price: 69.99,
    category: "Design",
    level: "Beginner",
  },
  {
    id: 4,
    title: "React & TypeScript - The Complete Guide",
    instructor: "Maximilian Schwarzmüller",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=300&fit=crop",
    duration: "38h",
    students: 10200,
    rating: 4.9,
    price: 84.99,
    category: "Web Development",
    level: "Advanced",
  },
  {
    id: 5,
    title: "Digital Marketing Masterclass 2024",
    instructor: "Phil Ebiner",
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop",
    duration: "32h",
    students: 7890,
    rating: 4.7,
    price: 74.99,
    category: "Marketing",
    level: "Beginner",
  },
  {
    id: 6,
    title: "iOS & Swift Development Bootcamp",
    instructor: "Angela Yu",
    thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=300&fit=crop",
    duration: "58h",
    students: 9340,
    rating: 4.8,
    price: 94.99,
    category: "Mobile Development",
    level: "Intermediate",
  },
];

const FeaturedCourses = () => {
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    const fetchCourses = async () => {
      const { data } = await supabase
        .from("courses")
        .select("*")
        .order("rating", { ascending: false })
        .limit(6);
      
      setCourses(data || []);
    };

    fetchCourses();
  }, []);
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12">
          <div>
            <h2 className="text-4xl font-bold mb-3">Featured Courses</h2>
            <p className="text-lg text-muted-foreground">
              Explore our most popular courses chosen by thousands of students
            </p>
          </div>
          <Link to="/courses">
            <Button variant="outline" size="lg" className="mt-6 md:mt-0 hover:gradient-primary hover:text-primary-foreground transition-all">
              View All Courses
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard 
              key={course.id} 
              id={course.id}
              title={course.title}
              instructor="SkillForge Instructor"
              thumbnail={course.thumbnail_url}
              duration={course.duration}
              students={course.total_students}
              rating={course.rating}
              price={course.price}
              category={course.category}
              level={course.level}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedCourses;
