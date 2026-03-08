import { Button } from "@/components/ui/button";
import { Play, ArrowRight, CheckCircle, Award, Users, BookOpen } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background */}
      <div className="absolute inset-0">
        <img 
          src={heroBg} 
          alt="Professional training environment" 
          className="w-full h-full object-cover opacity-15"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
      </div>

      {/* Decorative elements */}
      <div className="absolute top-32 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-32 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-5 py-2.5 rounded-full mb-8 animate-fade-in">
            <Award className="w-4 h-4" />
            <span className="text-sm font-semibold">Trusted by 10,000+ Professionals Worldwide</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground mb-6 leading-[1.1] animate-fade-in-up tracking-tight" style={{ animationDelay: "0.1s" }}>
            Transform Your Career with{" "}
            <span className="relative">
              <span className="text-primary">Expert-Led</span>
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 8C50 2 150 2 198 8" stroke="hsl(38 85% 52%)" strokeWidth="3" strokeLinecap="round"/>
              </svg>
            </span>{" "}
            Training
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-3xl mx-auto animate-fade-in-up leading-relaxed" style={{ animationDelay: "0.2s" }}>
            Access world-class professional development courses designed by industry leaders. 
            Build skills that matter and accelerate your career with IZYCOM Consults Ltd.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <Button variant="hero" size="xl" className="min-w-[200px]">
              Explore Courses
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="xl" className="min-w-[200px] group">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center mr-2 group-hover:bg-accent/20 transition-colors">
                <Play className="w-4 h-4 text-accent fill-accent" />
              </div>
              Watch Demo
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground animate-fade-in-up" style={{ animationDelay: "0.35s" }}>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span>Certificate Included</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span>Lifetime Access</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span>30-Day Guarantee</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
            {[
              { value: "50+", label: "Expert Courses", icon: BookOpen },
              { value: "10K+", label: "Active Learners", icon: Users },
              { value: "95%", label: "Completion Rate", icon: CheckCircle },
              { value: "4.9", label: "Average Rating", icon: Award },
            ].map((stat, index) => (
              <div key={index} className="relative group">
                <div className="absolute inset-0 bg-primary/5 rounded-2xl transform group-hover:scale-105 transition-transform duration-300" />
                <div className="relative p-6 text-center">
                  <stat.icon className="w-6 h-6 text-accent mx-auto mb-3" />
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;
