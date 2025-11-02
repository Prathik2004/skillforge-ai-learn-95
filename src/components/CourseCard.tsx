import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, Star, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

interface CourseCardProps {
  id: string;
  title: string;
  instructor: string;
  thumbnail: string;
  duration: string;
  students: number;
  rating: number;
  price: number;
  category: string;
  level: string;
}

const CourseCard = ({
  id,
  title,
  instructor,
  thumbnail,
  duration,
  students,
  rating,
  price,
  category,
  level,
}: CourseCardProps) => {
  return (
    <Card className="group overflow-hidden border-border hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10">
      <Link to={`/course/${id}`}>
        <div className="relative overflow-hidden">
          <img
            src={thumbnail}
            alt={title}
            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge className="bg-primary text-primary-foreground">{category}</Badge>
            <Badge variant="secondary">{level}</Badge>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <Button size="lg" className="gradient-primary text-primary-foreground">
              View Course
            </Button>
          </div>
        </div>
      </Link>

      <div className="p-5 space-y-4">
        <div>
          <Link to={`/course/${id}`}>
            <h3 className="font-bold text-lg mb-1 line-clamp-2 group-hover:text-primary transition-smooth">
              {title}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground">{instructor}</p>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{students.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 text-primary fill-primary" />
            <span className="font-semibold text-foreground">{rating}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div>
            <span className="text-2xl font-bold text-primary">${price}</span>
          </div>
          <Link to={`/course/${id}`}>
            <Button variant="outline" size="sm" className="hover:gradient-primary hover:text-primary-foreground transition-all">
              <BookOpen className="h-4 w-4 mr-2" />
              Enroll Now
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default CourseCard;
