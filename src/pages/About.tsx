import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  Target, 
  Eye, 
  Award, 
  Users, 
  BookOpen, 
  Globe, 
  CheckCircle,
  Linkedin,
  Mail,
  ArrowRight
} from "lucide-react";
import logoIzycom from "@/assets/logo-izycom.png";

const teamMembers = [
  {
    name: "Dr. Emmanuel Okonkwo",
    role: "Founder & CEO",
    bio: "20+ years in corporate training and organizational development. PhD in Business Administration.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face",
    linkedin: "#"
  },
  {
    name: "Adaeze Nwankwo",
    role: "Chief Learning Officer",
    bio: "Former L&D Director at Fortune 500. Expert in curriculum design and adult learning.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&crop=face",
    linkedin: "#"
  },
  {
    name: "Chukwuemeka Adeyemi",
    role: "Head of Technology",
    bio: "15+ years in EdTech. Built learning platforms serving millions of users globally.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face",
    linkedin: "#"
  },
  {
    name: "Ngozi Okafor",
    role: "Director of Partnerships",
    bio: "Strategic partnerships expert. Connected 500+ organizations with quality training.",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop&crop=face",
    linkedin: "#"
  }
];

const achievements = [
  { number: "50,000+", label: "Professionals Trained" },
  { number: "500+", label: "Corporate Partners" },
  { number: "200+", label: "Expert Courses" },
  { number: "15+", label: "Countries Served" }
];

const values = [
  {
    icon: Target,
    title: "Excellence",
    description: "We deliver world-class training that meets international standards and exceeds expectations."
  },
  {
    icon: Users,
    title: "Collaboration",
    description: "We believe in the power of partnership and collective growth for sustainable success."
  },
  {
    icon: BookOpen,
    title: "Innovation",
    description: "We continuously evolve our methods and technologies to deliver cutting-edge learning experiences."
  },
  {
    icon: Award,
    title: "Integrity",
    description: "We uphold the highest ethical standards in all our interactions and commitments."
  }
];

const certifications = [
  "ISO 9001:2015 Certified",
  "PMI Authorized Training Partner",
  "SHRM Recertification Provider",
  "CIPD Approved Centre"
];

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-primary via-primary/95 to-primary/90 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 bg-accent/20 text-accent border-accent/30">
              Established 2010
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 heading-display">
              Empowering Africa's
              <span className="block text-accent">Professional Excellence</span>
            </h1>
            <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
              IZYCOM Consults Ltd is a premier professional training and development company 
              dedicated to transforming careers and organizations across Africa and beyond.
            </p>
          </div>
        </div>
      </section>

      {/* Achievements Stats */}
      <section className="py-16 bg-background relative -mt-10 z-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {achievements.map((stat, index) => (
              <Card key={index} className="text-center p-6 shadow-card hover:shadow-card-hover transition-all duration-300 border-border/50">
                <CardContent className="p-0">
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">{stat.number}</div>
                  <div className="text-muted-foreground font-medium">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-3xl font-bold text-foreground">Our Mission</h2>
              </div>
              <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                To provide world-class professional training and consulting services that empower 
                individuals and organizations to achieve exceptional performance, drive innovation, 
                and lead with excellence in an ever-evolving global marketplace.
              </p>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Eye className="w-6 h-6 text-accent" />
                </div>
                <h2 className="text-3xl font-bold text-foreground">Our Vision</h2>
              </div>
              <p className="text-lg text-muted-foreground leading-relaxed">
                To be Africa's leading professional development partner, recognized globally for 
                transforming careers, building world-class organizations, and setting the standard 
                for excellence in corporate training and consulting.
              </p>
            </div>
            
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10 p-8 flex items-center justify-center">
                <img 
                  src={logoIzycom} 
                  alt="IZYCOM Consults Ltd" 
                  className="w-3/4 h-auto object-contain"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-accent/20 rounded-full blur-2xl" />
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
              What Drives Us
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Core Values
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              These principles guide every interaction, course, and partnership we undertake.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {values.map((value, index) => (
              <Card key={index} className="group hover:shadow-card-hover transition-all duration-300 border-border/50">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                    <value.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{value.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-accent/30 text-accent">
              Meet The Experts
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Leadership Team
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Experienced professionals dedicated to your growth and success.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {teamMembers.map((member, index) => (
              <Card key={index} className="group overflow-hidden hover:shadow-card-hover transition-all duration-300 border-border/50">
                <div className="aspect-square overflow-hidden">
                  <img 
                    src={member.image} 
                    alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <CardContent className="p-5">
                  <h3 className="font-semibold text-foreground text-lg">{member.name}</h3>
                  <p className="text-accent font-medium text-sm mb-3">{member.role}</p>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">{member.bio}</p>
                  <a 
                    href={member.linkedin} 
                    className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    Connect
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications & Accreditations */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Certifications & Accreditations
            </h2>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto">
              Recognized by leading international bodies for quality and excellence.
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto mb-12">
            {certifications.map((cert, index) => (
              <div 
                key={index}
                className="flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm px-5 py-3 rounded-full"
              >
                <CheckCircle className="w-5 h-5 text-accent" />
                <span className="font-medium">{cert}</span>
              </div>
            ))}
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="accent" size="lg" asChild>
              <Link to="/auth">
                Start Learning Today
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" asChild>
              <a href="mailto:info@izycom.org">
                <Mail className="w-5 h-5 mr-2" />
                Contact Us
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Global Reach */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-6">
              <Globe className="w-8 h-8 text-accent" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Global Reach, Local Impact
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              From our headquarters in Lagos, Nigeria, we serve professionals and organizations 
              across 15+ countries. Our hybrid training model combines the best of in-person 
              facilitation with cutting-edge digital learning experiences.
            </p>
            <div className="flex flex-wrap justify-center gap-3 text-sm">
              {["Nigeria", "Ghana", "Kenya", "South Africa", "UAE", "UK", "USA", "Canada"].map((country) => (
                <Badge key={country} variant="secondary" className="px-4 py-2">
                  {country}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
