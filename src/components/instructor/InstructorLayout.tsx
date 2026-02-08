import { ReactNode, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import InstructorSidebar from "./InstructorSidebar";

interface InstructorLayoutProps {
  children: ReactNode;
}

const InstructorLayout = ({ children }: InstructorLayoutProps) => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [isInstructor, setIsInstructor] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    const checkInstructorStatus = async () => {
      if (!user) {
        setCheckingRole(false);
        return;
      }

      // Check if user has admin role
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

      // Also check if user is instructor of any course
      const { data: courseData } = await supabase
        .from("courses")
        .select("id")
        .eq("instructor_id", user.id)
        .limit(1);

      setIsInstructor(!!roleData || (courseData && courseData.length > 0));
      setCheckingRole(false);
    };

    if (!isLoading) {
      if (!user) {
        navigate("/auth");
      } else {
        checkInstructorStatus();
      }
    }
  }, [user, isLoading, navigate]);

  useEffect(() => {
    if (!checkingRole && !isLoading && user && !isInstructor) {
      navigate("/");
    }
  }, [isInstructor, checkingRole, isLoading, user, navigate]);

  if (isLoading || checkingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !isInstructor) {
    return null;
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-muted/30">
        <InstructorSidebar />
        <SidebarInset className="flex-1">
          <header className="h-14 flex items-center gap-4 border-b border-border bg-background px-6">
            <SidebarTrigger />
          </header>
          <main className="flex-1 p-6">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default InstructorLayout;
