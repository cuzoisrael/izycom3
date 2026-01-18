import { Card, CardContent } from "@/components/ui/card";
import { 
  Briefcase, 
  TrendingUp, 
  Users, 
  BarChart3, 
  MessageSquare, 
  Shield,
  Lightbulb,
  Target
} from "lucide-react";

const categories = [
  {
    id: 1,
    title: "Leadership",
    description: "Develop executive presence and team management skills",
    icon: Briefcase,
    courseCount: 12,
    color: "from-primary to-primary/70"
  },
  {
    id: 2,
    title: "Project Management",
    description: "Master agile methodologies and project delivery",
    icon: Target,
    courseCount: 8,
    color: "from-accent to-accent/70"
  },
  {
    id: 3,
    title: "Finance & Accounting",
    description: "Financial analysis, budgeting, and reporting",
    icon: TrendingUp,
    courseCount: 10,
    color: "from-emerald-600 to-emerald-500"
  },
  {
    id: 4,
    title: "Human Resources",
    description: "Talent management and organizational development",
    icon: Users,
    courseCount: 7,
    color: "from-blue-600 to-blue-500"
  },
  {
    id: 5,
    title: "Marketing & Sales",
    description: "Digital marketing and sales strategy",
    icon: BarChart3,
    courseCount: 9,
    color: "from-purple-600 to-purple-500"
  },
  {
    id: 6,
    title: "Communication",
    description: "Professional writing and presentation skills",
    icon: MessageSquare,
    courseCount: 6,
    color: "from-amber-600 to-amber-500"
  },
  {
    id: 7,
    title: "Compliance & Ethics",
    description: "Regulatory compliance and business ethics",
    icon: Shield,
    courseCount: 5,
    color: "from-rose-600 to-rose-500"
  },
  {
    id: 8,
    title: "Innovation",
    description: "Creative thinking and problem-solving",
    icon: Lightbulb,
    courseCount: 4,
    color: "from-cyan-600 to-cyan-500"
  },
];

const Categories = () => {
  return (
    <section id="categories" className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Explore Course Categories
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Browse our comprehensive catalog of professional development courses across various domains.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((category, index) => (
            <Card 
              key={category.id}
              className="group cursor-pointer shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <CardContent className="p-6">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <category.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {category.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {category.description}
                </p>
                <span className="text-sm font-medium text-primary">
                  {category.courseCount} Courses →
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
