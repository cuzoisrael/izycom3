import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { GraduationCap, CheckCircle, Clock, XCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const InstructorApplication = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    bio: "",
    expertise: "",
    experience_years: 0,
    portfolio_url: "",
    motivation: "",
  });

  const { data: existing, isLoading } = useQuery({
    queryKey: ["instructor-application", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase
        .from("instructor_applications")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in");
      const { error } = await supabase.from("instructor_applications").insert({
        user_id: user.id,
        ...form,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Application submitted! We'll review it shortly.");
      navigate("/dashboard");
    },
    onError: (e) => toast.error(e.message),
  });

  if (!user) {
    navigate("/auth");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const statusConfig = {
    pending: { icon: Clock, color: "secondary" as const, text: "Under Review" },
    approved: { icon: CheckCircle, color: "default" as const, text: "Approved" },
    rejected: { icon: XCircle, color: "destructive" as const, text: "Rejected" },
  };

  if (existing) {
    const status = statusConfig[existing.status as keyof typeof statusConfig] || statusConfig.pending;
    const StatusIcon = status.icon;
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background pt-24 pb-16">
          <div className="max-w-2xl mx-auto px-4">
            <Card>
              <CardHeader className="text-center">
                <GraduationCap className="w-12 h-12 mx-auto text-primary mb-4" />
                <CardTitle>Instructor Application</CardTitle>
                <CardDescription>Your application status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-center">
                <Badge variant={status.color} className="text-base px-4 py-2">
                  <StatusIcon className="w-4 h-4 mr-2" />
                  {status.text}
                </Badge>
                <p className="text-muted-foreground">
                  {existing.status === "pending" && "Your application is being reviewed by our team. We'll notify you once a decision is made."}
                  {existing.status === "approved" && "Congratulations! You've been approved as an instructor. You can now create courses."}
                  {existing.status === "rejected" && `Your application was not approved. ${existing.rejection_reason || "Please contact support for details."}`}
                </p>
                {existing.status === "approved" && (
                  <Button variant="hero" onClick={() => navigate("/instructor")}>
                    Go to Instructor Dashboard
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background pt-24 pb-16">
        <div className="max-w-2xl mx-auto px-4">
          <Card>
            <CardHeader className="text-center">
              <GraduationCap className="w-12 h-12 mx-auto text-primary mb-4" />
              <CardTitle className="text-2xl">Apply to Become an Instructor</CardTitle>
              <CardDescription>
                Share your expertise with our community. Fill out the form below and our team will review your application.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!form.full_name || !form.email || !form.expertise) {
                    toast.error("Please fill in all required fields");
                    return;
                  }
                  submitMutation.mutate();
                }}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name *</Label>
                    <Input id="full_name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expertise">Area of Expertise *</Label>
                  <Input id="expertise" required placeholder="e.g. Cybersecurity, Cloud Computing, GRC" value={form.expertise} onChange={(e) => setForm({ ...form, expertise: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experience_years">Years of Experience</Label>
                  <Input id="experience_years" type="number" min={0} max={50} value={form.experience_years} onChange={(e) => setForm({ ...form, experience_years: parseInt(e.target.value) || 0 })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea id="bio" rows={3} placeholder="Tell us about yourself..." value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="portfolio_url">Portfolio / LinkedIn URL</Label>
                  <Input id="portfolio_url" type="url" placeholder="https://..." value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="motivation">Why do you want to teach on IZYCOM?</Label>
                  <Textarea id="motivation" rows={4} placeholder="Share your motivation..." value={form.motivation} onChange={(e) => setForm({ ...form, motivation: e.target.value })} />
                </div>

                <Button type="submit" variant="hero" className="w-full" disabled={submitMutation.isPending}>
                  {submitMutation.isPending ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default InstructorApplication;
