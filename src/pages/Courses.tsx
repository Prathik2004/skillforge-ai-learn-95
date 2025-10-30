import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CourseCard from "@/components/CourseCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

const ALL_COURSES = [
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
  {
    id: 7,
    title: "AWS Certified Solutions Architect",
    instructor: "Stephane Maarek",
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop",
    duration: "45h",
    students: 11200,
    rating: 4.9,
    price: 99.99,
    category: "Cloud Computing",
    level: "Advanced",
  },
  {
    id: 8,
    title: "The Complete JavaScript Course 2024",
    instructor: "Jonas Schmedtmann",
    thumbnail: "https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400&h=300&fit=crop",
    duration: "46h",
    students: 15300,
    rating: 4.9,
    price: 84.99,
    category: "Web Development",
    level: "Beginner",
  },
  {
    id: 9,
    title: "Blockchain and Cryptocurrency Explained",
    instructor: "David Katz",
    thumbnail: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&h=300&fit=crop",
    duration: "35h",
    students: 5670,
    rating: 4.6,
    price: 79.99,
    category: "Blockchain",
    level: "Intermediate",
  },
];

const CATEGORIES = ["All", "Web Development", "Data Science", "Design", "Marketing", "Mobile Development", "Cloud Computing", "Blockchain"];

const Courses = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredCourses = ALL_COURSES.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Header Section */}
      <section className="pt-24 pb-12 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl font-bold mb-4">Explore Courses</h1>
          <p className="text-lg text-muted-foreground mb-8">
            Discover your next learning adventure from our collection of expert-led courses
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search for courses..."
              className="pl-12 h-14 text-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Filters and Courses */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {/* Category Filters */}
          <div className="mb-8 flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filter by:</span>
            </div>
            {CATEGORIES.map((category) => (
              <Badge
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                className={`cursor-pointer px-4 py-2 text-sm ${
                  selectedCategory === category
                    ? "gradient-primary text-primary-foreground hover:opacity-90"
                    : "hover:border-primary hover:text-primary"
                } transition-all`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>

          {/* Results Count */}
          <div className="mb-6">
            <p className="text-muted-foreground">
              Showing {filteredCourses.length} {filteredCourses.length === 1 ? "course" : "courses"}
            </p>
          </div>

          {/* Courses Grid */}
          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <CourseCard key={course.id} {...course} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-xl text-muted-foreground mb-4">No courses found matching your criteria</p>
              <Button onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}>
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Courses;
