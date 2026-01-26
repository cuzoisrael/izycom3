import { Clock, Users, Award, PlayCircle, FileText, Download, Infinity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface EnrollmentCardProps {
  courseId: string;
  courseName: string;
  price: number;
  originalPrice?: number;
  duration: string;
  students: number;
  lastUpdated: string;
}

const EnrollmentCard = ({
  courseId,
  courseName,
  price,
  originalPrice,
  duration,
  students,
  lastUpdated,
}: EnrollmentCardProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: enrollment, isLoading: enrollmentLoading } = useQuery({
    queryKey: ["enrollment", courseId, user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("enrollments")
        .select("*")
        .eq("course_id", courseId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in to enroll");
      
      const { data, error } = await supabase
        .from("enrollments")
        .insert({
          course_id: courseId,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["enrollment", courseId] });
      queryClient.invalidateQueries({ queryKey: ["enrollment-count", courseId] });
      toast.success("Successfully enrolled in the course!");

      // Send enrollment confirmation email
      try {
        await supabase.functions.invoke("send-enrollment-email", {
          body: {
            type: "enrollment",
            courseId,
            courseName,
            userEmail: user?.email,
            userName: user?.user_metadata?.full_name || user?.email?.split("@")[0],
          },
        });
      } catch (emailError) {
        console.error("Failed to send enrollment email:", emailError);
        // Don't show error to user - enrollment was successful
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleEnroll = () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    enrollMutation.mutate();
  };

  const features = [
    { icon: PlayCircle, text: "On-demand video lessons" },
    { icon: FileText, text: "Articles and resources" },
    { icon: Download, text: "Downloadable materials" },
    { icon: Infinity, text: "Full lifetime access" },
    { icon: Award, text: "Certificate of completion" },
  ];

  const discount = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;
  const isEnrolled = !!enrollment;
  const isFree = price === 0;

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-lg sticky top-24">
      <div className="space-y-6">
        {/* Price */}
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-bold text-foreground">
            {isFree ? "Free" : `$${price}`}
          </span>
          {originalPrice && !isFree && (
            <>
              <span className="text-xl text-muted-foreground line-through">${originalPrice}</span>
              <span className="bg-accent/10 text-accent px-2 py-1 rounded-full text-sm font-semibold">
                {discount}% off
              </span>
            </>
          )}
        </div>

        {/* Urgency */}
        {!isEnrolled && originalPrice && !isFree && (
          <div className="bg-accent/10 border border-accent/20 rounded-lg p-3">
            <p className="text-accent font-medium text-sm text-center">
              🔥 Limited time offer! Enroll now and save
            </p>
          </div>
        )}

        {/* CTA Buttons */}
        <div className="space-y-3">
          {isEnrolled ? (
            <Button variant="hero" size="xl" className="w-full">
              <PlayCircle className="w-5 h-5 mr-2" />
              Continue Learning
            </Button>
          ) : (
            <>
              <Button 
                variant="hero" 
                size="xl" 
                className="w-full" 
                onClick={handleEnroll}
                disabled={enrollMutation.isPending}
              >
                {enrollMutation.isPending ? "Enrolling..." : isFree ? "Enroll for Free" : "Enroll Now"}
              </Button>
              {!user && (
                <p className="text-center text-sm text-muted-foreground">
                  Sign in required to enroll
                </p>
              )}
            </>
          )}
        </div>

        {!isEnrolled && (
          <p className="text-center text-sm text-muted-foreground">
            30-Day Money-Back Guarantee
          </p>
        )}

        {/* Course includes */}
        <div className="space-y-4 pt-4 border-t border-border">
          <h4 className="font-semibold text-foreground">This course includes:</h4>
          <ul className="space-y-3">
            {features.map((feature, index) => (
              <li key={index} className="flex items-center gap-3 text-muted-foreground">
                <feature.icon className="w-5 h-5 text-primary" />
                <span>{feature.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Course stats */}
        <div className="space-y-3 pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Duration</span>
            <span className="font-medium text-foreground flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {duration}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Students</span>
            <span className="font-medium text-foreground flex items-center gap-1">
              <Users className="w-4 h-4" />
              {students.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Last updated</span>
            <span className="font-medium text-foreground">{lastUpdated}</span>
          </div>
        </div>

        {/* Share */}
        <div className="flex items-center justify-center gap-4 pt-4 border-t border-border">
          <Button variant="ghost" size="sm">Share</Button>
          <Button variant="ghost" size="sm">Gift this course</Button>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentCard;
