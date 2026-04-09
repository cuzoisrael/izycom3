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
  ArrowRight,
  Code,
  Cpu,
  BriefcaseBusiness
} from "lucide-react";
import logoIzycom from "@/assets/logo-izycom.png";
import aboutHero from "@/assets/about-hero.jpg";
import teamCiu from "@/assets/team-ciu.jpg";
import teamChinyere from "@/assets/team-chinyere.jpg";
import teamFanny from "@/assets/team-fanny.jpg";
import teamChizulum from "@/assets/team-chizulum.jpg";

const teamMembers = [
  {
    name: "C.I.U",
    role: "Chief Executive Officer",
    bio: "Visionary leader with deep expertise in ICT consulting and business strategy. Drives IZYCOM's mission to transform ideas into impactful solutions.",
    image: teamCiu,
    linkedin: "#"
  },
  {
    name: "Chinyere Dominic",
    role: "Chief Financial Officer",
    bio: "Seasoned financial strategist ensuring fiscal excellence and sustainable growth across all IZYCOM operations and partnerships.",
    image: teamChinyere,
    linkedin: "#"
  },
  {
    name: "Fanny Unaka",
    role: "Human Resources Manager",
    bio: "People-first leader fostering a culture of innovation, collaboration, and professional development within IZYCOM.",
    image: teamFanny,
    linkedin: "#"
  },
  {
    name: "Chizulum Zoagba",
    role: "General Manager",
    bio: "Operations expert ensuring seamless delivery of IZYCOM's consulting, training, and technology services to clients across Africa.",
    image: teamChizulum,
    linkedin: "#"
  }
];

const achievements = [
  { number: "2016", label: "Year Founded" },
  { number: "500+", label: "Corporate Partners" },
  { number: "200+", label: "Expert Courses" },
  { number: "15+", label: "Countries Served" }
];

const values = [
  {
    icon: Target,
    title: "Excellence",
    description: "We deliver world-class training and consulting that meets international standards and exceeds expectations."
  },
  {
    icon: Users,
    title: "Collaboration",
    description: "We believe in the power of partnership and collective growth for sustainable success."
  },
  {
    icon: BookOpen,
    title: "Innovation",
    description: "We continuously evolve our methods and technologies to deliver cutting-edge solutions."
  },
  {
    icon: Award,
    title: "Integrity",
    description: "We uphold the highest ethical standards in all our interactions and commitments."
  }
];

const services = [
  {
    icon: Cpu,
    title: "ICT Solutions",
    description: "Information and communication technology consulting tailored to your business needs."
  },
  {
    icon: Code,
    title: "Software Development",
    description: "Custom software solutions and business process automation to streamline operations."
  },
  {
    icon: BriefcaseBusiness,
    title: "Corporate Training",
    description: "Professional development programs designed to upskill teams and drive organizational growth."
  },
  {
    icon: Globe,
    title: "Business Consulting",
    description: "Strategic guidance to navigate market complexities and seize growth opportunities."
  }
];

const certifications = [
  "CAC Registered (August 2021)",
  "ISO 9001:2015 Certified",
  "PMI Authorized Training Partner",
  "CIPD Approved Centre"
];

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section with Image */}
      <section className="relative pt-20 min-h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={aboutHero} 
            alt="IZYCOM team collaborating" 
            className="w-full h-full object-cover"
            width={1920}
            height={800}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/80 to-primary/60" />
        </div>
        <div className="container mx-auto px-4 relative z-10 py-20">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-6 bg-accent/20 text-accent border-accent/30">
              Founded 2016 · CAC Registered 2021
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 heading-display">
              Transforming Ideas Into
              <span className="block text-accent">Impactful Solutions</span>
            </h1>
            <p className="text-xl text-primary-foreground/85 max-w-2xl leading-relaxed">
              IZYCOM CONSULTS LTD is a leading consultancy firm dedicated to delivering 
              innovative solutions in ICT, software development, business process automation, 
              and corporate training across Nigeria and beyond.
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

      {/* Our Story */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div>
              <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
                Our Story
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                Built on Vision, Driven by Innovation
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Founded in 2016 and officially registered with the Corporate Affairs Commission (CAC) 
                  in August 2021, IZYCOM CONSULTS LTD has established itself as a leading consultancy 
                  firm dedicated to delivering innovative solutions across various sectors.
                </p>
                <p>
                  With a focus on information and communication technology (ICT), software development, 
                  business process automation, and corporate training, we empower businesses and individuals 
                  to achieve their goals in a rapidly evolving landscape.
                </p>
                <p>
                  Our approach is rooted in extensive research and understanding of market trends. We leverage 
                  our collective knowledge to guide our clients through the complexities of the modern business 
                  environment, ensuring they are well-equipped to navigate challenges and seize opportunities.
                </p>
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10 p-8 flex items-center justify-center">
                <img 
                  src={logoIzycom} 
                  alt="IZYCOM Consults Ltd" 
                  className="w-3/4 h-auto object-contain"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-accent/20 rounded-full blur-2xl" />
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="border-primary/20 hover:shadow-card-hover transition-all duration-300">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <Target className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-4">Our Mission</h3>
                <p className="text-muted-foreground leading-relaxed">
                  To provide world-class professional training, ICT solutions, and consulting services 
                  that empower individuals and organizations to achieve exceptional performance, drive 
                  innovation, and lead with excellence in an ever-evolving global marketplace.
                </p>
              </CardContent>
            </Card>
            <Card className="border-accent/20 hover:shadow-card-hover transition-all duration-300">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-6">
                  <Eye className="w-7 h-7 text-accent" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-4">Our Vision</h3>
                <p className="text-muted-foreground leading-relaxed">
                  To be Africa's leading professional development and technology consulting partner, 
                  recognized globally for transforming careers, building world-class organizations, 
                  and setting the standard for excellence in corporate training and ICT consulting.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
              What We Do
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Core Services
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Comprehensive solutions spanning technology, training, and strategic consulting.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {services.map((service, index) => (
              <Card key={index} className="group hover:shadow-card-hover transition-all duration-300 border-border/50">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                    <service.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{service.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{service.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-accent/30 text-accent">
              What Drives Us
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Our Core Values
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              These principles guide every interaction, project, and partnership we undertake.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {values.map((value, index) => (
              <Card key={index} className="group hover:shadow-card-hover transition-all duration-300 border-border/50">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-accent/10 group-hover:bg-accent/20 flex items-center justify-center mx-auto mb-4 transition-colors">
                    <value.icon className="w-8 h-8 text-accent" />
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
            <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
              Our Visionary Leadership
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Meet The Team
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Experienced professionals with a shared vision of excellence and a commitment 
              to client satisfaction, bringing diverse expertise from various industries.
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
                    loading="lazy"
                    width={512}
                    height={512}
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
              From our headquarters in Nigeria, we serve professionals and organizations 
              across 15+ countries. With a passion for innovation and a dedication to excellence, 
              IZYCOM CONSULTS LTD is poised to lead in transforming ideas into impactful solutions.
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
