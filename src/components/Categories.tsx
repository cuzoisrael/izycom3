import { Card, CardContent } from "@/components/ui/card";
import { 
  Briefcase, 
  TrendingUp, 
  Users, 
  BarChart3, 
  MessageSquare, 
  Shield,
  Lightbulb,
  Target,
  ArrowRight
} from "lucide-react";

const categories = [
  {
    id: 1,
    title: "Leadership",
    description: "Develop executive presence and team management skills",
    icon: Briefcase,
    courseCount: 12,
  },
  {
    id: 2,
    title: "Project Management",
    description: "Master agile methodologies and project delivery",
    icon: Target,
    courseCount: 8,
  },
  {
    id: 3,
    title: "Finance & Accounting",
    description: "Financial analysis, budgeting, and reporting",
    icon: TrendingUp,
    courseCount: 10,
  },
  {
    id: 4,
    title: "Human Resources",
    description: "Talent management and organizational development",
    icon: Users,
    courseCount: 7,
  },
  {
    id: 5,
    title: "Marketing & Sales",
    description: "Digital marketing and sales strategy",
    icon: BarChart3,
    courseCount: 9,
  },
  {
    id: 6,
    title: "Communication",
    description: "Professional writing and presentation skills",
    icon: MessageSquare,
    courseCount: 6,
  },
  {
    id: 7,
    title: "Compliance & Ethics",
    description: "Regulatory compliance and business ethics",
    icon: Shield,
    courseCount: 5,
  },
  {
    id: 8,
    title: "Innovation",
    description: "Creative thinking and problem-solving",
    icon: Lightbulb,
    courseCount: 4,
  },
];

const Categories = () => {
  return (
    <section id="categories" className="py-24 bg-secondary/40">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-5">
            Explore Course Categories
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Browse our comprehensive catalog of professional development courses across various domains.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <Card 
              key={category.id}
              className="group cursor-pointer border-0 shadow-card hover:shadow-card-hover transition-all duration-500 hover:-translate-y-2 animate-fade-in bg-card"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <CardContent className="p-6">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                  <category.icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors duration-300" />
                </div>
                <h3 className="font-bold text-lg text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
                  {category.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  {category.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-primary">
                    {category.courseCount} Courses
                  </span>
                  <ArrowRight className="w-4 h-4 text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
