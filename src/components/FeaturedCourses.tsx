import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Star, ArrowRight } from "lucide-react";

const courses = [
  {
    id: 1,
    title: "Leadership & Management Excellence",
    description: "Master essential leadership skills and strategic management techniques for modern organizations.",
    instructor: "Dr. Sarah Mitchell",
    duration: "12 hours",
    students: 2345,
    rating: 4.9,
    level: "Intermediate",
    category: "Leadership",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=250&fit=crop"
  },
  {
    id: 2,
    title: "Project Management Professional (PMP)",
    description: "Comprehensive PMP exam preparation with real-world project scenarios and case studies.",
    instructor: "James Anderson",
    duration: "24 hours",
    students: 3892,
    rating: 4.8,
    level: "Advanced",
    category: "Management",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop"
  },
  {
    id: 3,
    title: "Financial Analysis & Planning",
    description: "Learn financial modeling, analysis techniques, and strategic planning for business growth.",
    instructor: "Emily Chen",
    duration: "16 hours",
    students: 1756,
    rating: 4.9,
    level: "Intermediate",
    category: "Finance",
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&h=250&fit=crop"
  },
  {
    id: 4,
    title: "Digital Marketing Mastery",
    description: "Complete guide to modern digital marketing strategies, SEO, and social media management.",
    instructor: "Michael Torres",
    duration: "18 hours",
    students: 4521,
    rating: 4.7,
    level: "Beginner",
    category: "Marketing",
    image: "https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=400&h=250&fit=crop"
  },
  {
    id: 5,
    title: "Human Resources Management",
    description: "Strategic HR practices, talent acquisition, and employee development frameworks.",
    instructor: "Rachel Thompson",
    duration: "14 hours",
    students: 2198,
    rating: 4.8,
    level: "Intermediate",
    category: "HR",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&h=250&fit=crop"
  },
  {
    id: 6,
    title: "Business Communication Skills",
    description: "Enhance your professional communication, presentation, and negotiation abilities.",
    instructor: "David Williams",
    duration: "10 hours",
    students: 5234,
    rating: 4.9,
    level: "Beginner",
    category: "Soft Skills",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=400&h=250&fit=crop"
  },
];

const FeaturedCourses = () => {
  return (
    <section id="courses" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 px-4 py-2 border-primary/30 text-primary">
            Featured Courses
          </Badge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-5">
            Expand Your Professional Skills
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Discover our most popular courses designed to accelerate your career growth and enhance your expertise.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course, index) => (
            <Card 
              key={course.id} 
              className="group overflow-hidden border-0 shadow-card hover:shadow-card-hover transition-all duration-500 animate-fade-in-up bg-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative overflow-hidden">
                <img 
                  src={course.image} 
                  alt={course.title}
                  className="w-full h-52 object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground border-0 font-semibold">
                  {course.category}
                </Badge>
                <div className="absolute top-4 right-4 flex items-center gap-1 bg-foreground/80 backdrop-blur-sm text-background px-2 py-1 rounded-full text-sm">
                  <Star className="w-3.5 h-3.5 text-accent fill-accent" />
                  <span className="font-semibold">{course.rating}</span>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {course.duration}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    {course.students.toLocaleString()}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors duration-300">
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {course.description}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <span className="text-sm text-muted-foreground">By <span className="text-foreground font-medium">{course.instructor}</span></span>
                  <Badge variant="secondary" className="text-xs font-medium">{course.level}</Badge>
                </div>
              </CardContent>
              <CardFooter className="px-6 pb-6 pt-0">
                <Button variant="outline" className="w-full group/btn hover:bg-primary hover:text-primary-foreground hover:border-primary" asChild>
                  <Link to={`/course/${course.id}`}>
                    View Course
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="text-center mt-16">
          <Button variant="hero" size="lg" className="min-w-[200px]">
            View All Courses
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCourses;
