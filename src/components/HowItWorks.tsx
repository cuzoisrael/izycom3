import { Card, CardContent } from "@/components/ui/card";
import { UserPlus, BookOpen, Award, TrendingUp } from "lucide-react";

const steps = [
  {
    id: 1,
    title: "Create Your Account",
    description: "Sign up for free and set up your learner profile in minutes.",
    icon: UserPlus,
  },
  {
    id: 2,
    title: "Choose Your Courses",
    description: "Browse our catalog and select courses that match your goals.",
    icon: BookOpen,
  },
  {
    id: 3,
    title: "Learn at Your Pace",
    description: "Access content anytime, anywhere with our flexible learning platform.",
    icon: TrendingUp,
  },
  {
    id: 4,
    title: "Earn Certificates",
    description: "Complete courses and receive professional certificates to showcase.",
    icon: Award,
  },
];

const HowItWorks = () => {
  return (
    <section id="about" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Start your learning journey in four simple steps and unlock your professional potential.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <div key={step.id} className="relative animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-full h-0.5 bg-gradient-to-r from-primary/50 to-primary/10" />
              )}
              
              <Card className="relative shadow-card hover:shadow-card-hover transition-all duration-300 h-full">
                <CardContent className="p-6 text-center">
                  <div className="relative inline-flex mb-4">
                    <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center">
                      <step.icon className="w-8 h-8 text-primary-foreground" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent text-accent-foreground text-sm font-bold flex items-center justify-center">
                      {step.id}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
