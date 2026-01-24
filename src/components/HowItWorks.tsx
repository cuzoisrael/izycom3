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
    <section id="about" className="py-24 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/3 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-5">
            How It Works
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Start your learning journey in four simple steps and unlock your professional potential.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={step.id} className="relative animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[60%] w-full h-[2px]">
                  <div className="h-full bg-gradient-to-r from-primary/40 to-primary/10 rounded-full" />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary/20" />
                </div>
              )}
              
              <Card className="relative border-0 shadow-card hover:shadow-card-hover transition-all duration-500 h-full group bg-card">
                <CardContent className="p-8 text-center">
                  <div className="relative inline-flex mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-button">
                      <step.icon className="w-9 h-9 text-primary-foreground" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent text-foreground text-sm font-bold flex items-center justify-center shadow-accent">
                      {step.id}
                    </span>
                  </div>
                  <h3 className="font-bold text-xl text-foreground mb-3">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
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
