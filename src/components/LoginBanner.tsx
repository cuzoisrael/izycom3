import { Link } from "react-router-dom";
import { LogIn, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LoginBannerProps {
  variant?: "grc" | "vapt";
}

const LoginBanner = ({ variant = "grc" }: LoginBannerProps) => {
  const isVapt = variant === "vapt";

  return (
    <div className={`mx-auto max-w-2xl rounded-xl border p-6 text-center space-y-3 ${
      isVapt
        ? "border-destructive/30 bg-destructive/5"
        : "border-primary/30 bg-primary/5"
    }`}>
      <div className={`mx-auto w-12 h-12 rounded-xl flex items-center justify-center ${
        isVapt ? "bg-destructive/10" : "bg-primary/10"
      }`}>
        <ShieldAlert className={`w-6 h-6 ${isVapt ? "text-destructive" : "text-primary"}`} />
      </div>
      <h3 className="text-base font-semibold text-foreground">Sign in to get started</h3>
      <p className="text-sm text-muted-foreground max-w-md mx-auto">
        {isVapt
          ? "Log in to run VAPT assessments, save sessions, and access your history."
          : "Log in to start GRC consultations, save conversations, and share reports."}
      </p>
      <Button asChild className={isVapt ? "bg-destructive hover:bg-destructive/90" : ""}>
        <Link to="/auth">
          <LogIn className="w-4 h-4 mr-2" /> Sign In
        </Link>
      </Button>
    </div>
  );
};

export default LoginBanner;
