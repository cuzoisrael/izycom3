import { Button } from "@/components/ui/button";
import { ArrowRight, Mail, Phone, MapPin, Linkedin, Twitter, Facebook, Instagram } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import logoIzycom from "@/assets/logo-izycom.png";

const Footer = () => {
  return (
    <footer id="contact" className="bg-foreground text-background">
      {/* CTA Section */}
      <div className="border-b border-background/10">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 heading-display">
              Ready to Elevate Your Career?
            </h2>
            <p className="text-background/70 max-w-2xl mx-auto mb-8 text-lg">
              Join thousands of professionals who are advancing their careers with world-class training from IZYCOM Consults Ltd.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
              <Input 
                type="email" 
                placeholder="Enter your email address"
                className="bg-background/10 border-background/20 text-background placeholder:text-background/50 h-14 text-base"
              />
              <Button variant="accent" size="lg" className="w-full sm:w-auto h-14 px-8">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-background/50 text-sm mt-4">
              Start your free trial today. No credit card required.
            </p>
          </div>
        </div>
      </div>

      {/* Footer Links */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <img src={logoIzycom} alt="IZYCOM Consults Ltd" className="h-12 w-auto" />
              <div>
                <span className="font-bold text-xl block">IZYCOM</span>
                <span className="text-background/60 text-sm">Consults Ltd</span>
              </div>
            </div>
            <p className="text-background/70 mb-6 max-w-sm leading-relaxed">
              Empowering professionals with world-class training and development solutions. Your partner in professional excellence.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-accent hover:text-foreground transition-all duration-300">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-accent hover:text-foreground transition-all duration-300">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-accent hover:text-foreground transition-all duration-300">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-accent hover:text-foreground transition-all duration-300">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-5 text-background">Company</h4>
            <ul className="space-y-3 text-background/70">
              <li><Link to="/about" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link to="/courses" className="hover:text-accent transition-colors">Our Courses</Link></li>
              <li><Link to="/become-instructor" className="hover:text-accent transition-colors">Become an Instructor</Link></li>
              <li><a href="#" className="hover:text-accent transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-accent transition-colors">Blog</a></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-semibold mb-5 text-background">Categories</h4>
            <ul className="space-y-3 text-background/70">
              <li><a href="#" className="hover:text-accent transition-colors">Leadership</a></li>
              <li><a href="#" className="hover:text-accent transition-colors">Project Management</a></li>
              <li><a href="#" className="hover:text-accent transition-colors">Finance</a></li>
              <li><a href="#" className="hover:text-accent transition-colors">Marketing</a></li>
              <li><a href="#" className="hover:text-accent transition-colors">Human Resources</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-5 text-background">Contact Us</h4>
            <ul className="space-y-4 text-background/70">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-0.5 shrink-0 text-accent" />
                <span>CBD, Abuja, Nigeria</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 shrink-0 text-accent" />
                <a href="tel:+2347064582355" className="hover:text-accent transition-colors">+234 706 458 2355</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 shrink-0 text-accent" />
                <a href="mailto:info@izycom.org" className="hover:text-accent transition-colors">info@izycom.org</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-background/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-background/50">
            <p>© {new Date().getFullYear()} IZYCOM Consults Ltd. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy" className="hover:text-accent transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-accent transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
