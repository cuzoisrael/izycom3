import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Shield, LogOut, User, GraduationCap, ShieldCheck, BarChart3, Calendar } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import logoIzycom from "@/assets/logo-izycom.png";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAdmin, isInstructor, signOut, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/50">
      <div className="container mx-auto px-4 h-18 flex items-center justify-between py-3">
        <Link to="/" className="flex items-center gap-3">
          <img src={logoIzycom} alt="IZYCOM Consults Ltd" className="h-11 w-auto" />
          <div className="hidden sm:block">
            <span className="font-bold text-xl text-foreground block leading-tight">IZYCOM</span>
            <span className="text-xs text-muted-foreground">Consults Ltd</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link to="/courses" className="text-muted-foreground hover:text-primary font-medium transition-colors">Courses</Link>
          <a href="/#categories" className="text-muted-foreground hover:text-primary font-medium transition-colors">Categories</a>
          <Link to="/about" className="text-muted-foreground hover:text-primary font-medium transition-colors">About</Link>
          <Link to="/contact" className="text-muted-foreground hover:text-primary font-medium transition-colors">Contact</Link>
          <Link to="/grc" className="text-muted-foreground hover:text-primary font-medium transition-colors flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" /> GRC
          </Link>
          <Link to="/vapt" className="text-muted-foreground hover:text-destructive font-medium transition-colors flex items-center gap-1">
            <Shield className="w-4 h-4" /> VAPT
          </Link>
          <Link to="/compliance-calendar" className="text-muted-foreground hover:text-primary font-medium transition-colors flex items-center gap-1">
            <Calendar className="w-4 h-4" /> Calendar
          </Link>
          <Link to="/become-instructor" className="text-muted-foreground hover:text-primary font-medium transition-colors flex items-center gap-1">
            <GraduationCap className="w-4 h-4" /> Teach
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isLoading ? (
            <div className="w-10 h-10 animate-pulse bg-muted rounded-full" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-11 w-11 rounded-full border-2 border-primary/20 hover:border-primary/40">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                      {user.email?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <div className="flex items-center justify-start gap-2 p-3">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium text-sm">{user.email}</p>
                    {isAdmin && (
                      <p className="w-fit text-xs text-accent flex items-center gap-1 font-semibold">
                        <Shield className="w-3 h-3" /> Admin
                      </p>
                    )}
                  </div>
                </div>
                <DropdownMenuSeparator />
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="cursor-pointer">
                      <Shield className="mr-2 h-4 w-4" />
                      Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                {isInstructor && (
                  <DropdownMenuItem asChild>
                    <Link to="/instructor" className="cursor-pointer">
                      <GraduationCap className="mr-2 h-4 w-4" />
                      Instructor Portal
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    My Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" asChild className="font-medium">
                <Link to="/auth">Log In</Link>
              </Button>
              <Button variant="hero" asChild>
                <Link to="/auth">Get Started</Link>
              </Button>
            </>
          )}
        </div>

        <button 
          className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-background border-b border-border p-4 animate-fade-in">
          <nav className="flex flex-col gap-1">
            <Link to="/courses" className="text-muted-foreground hover:text-primary hover:bg-muted px-4 py-3 rounded-lg font-medium transition-colors">Courses</Link>
            <a href="/#categories" className="text-muted-foreground hover:text-primary hover:bg-muted px-4 py-3 rounded-lg font-medium transition-colors">Categories</a>
            <Link to="/about" className="text-muted-foreground hover:text-primary hover:bg-muted px-4 py-3 rounded-lg font-medium transition-colors">About</Link>
            <Link to="/contact" className="text-muted-foreground hover:text-primary hover:bg-muted px-4 py-3 rounded-lg font-medium transition-colors">Contact</Link>
            <Link to="/grc" className="text-muted-foreground hover:text-primary hover:bg-muted px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> GRC AI
            </Link>
            <Link to="/vapt" className="text-muted-foreground hover:text-destructive hover:bg-muted px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
              <Shield className="w-4 h-4" /> VAPT
            </Link>
            <Link to="/compliance-calendar" className="text-muted-foreground hover:text-primary hover:bg-muted px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Compliance Calendar
            </Link>
            <Link to="/become-instructor" className="text-muted-foreground hover:text-primary hover:bg-muted px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
              <GraduationCap className="w-4 h-4" /> Become an Instructor
            </Link>
            <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-border">
              {user ? (
                <>
                  {isAdmin && (
                    <Button variant="outline" className="w-full justify-start" asChild>
                      <Link to="/admin">
                        <Shield className="w-4 h-4 mr-2" /> Admin Panel
                      </Link>
                    </Button>
                  )}
                  {isInstructor && (
                    <Button variant="outline" className="w-full justify-start" asChild>
                      <Link to="/instructor">
                        <GraduationCap className="w-4 h-4 mr-2" /> Instructor Portal
                      </Link>
                    </Button>
                  )}
                  <Button variant="ghost" className="w-full justify-start" onClick={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" /> Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" className="w-full" asChild>
                    <Link to="/auth">Log In</Link>
                  </Button>
                  <Button variant="hero" className="w-full" asChild>
                    <Link to="/auth">Get Started</Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
