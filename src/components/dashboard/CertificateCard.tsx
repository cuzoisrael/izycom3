import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { generateCertificatePDF } from "@/lib/generateCertificate";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { User } from "@supabase/supabase-js";

interface CertificateCardProps {
  enrollment: {
    id: string;
    course_id: string;
    completed_at: string | null;
    courses: {
      id: string;
      title: string;
      instructor_name: string | null;
    };
  };
  user: User;
  profileName?: string | null;
}

const CertificateCard = ({ enrollment, user, profileName }: CertificateCardProps) => {
  const queryClient = useQueryClient();
  const recipientName = profileName || user.email || "Learner";
  const completionDate = enrollment.completed_at
    ? new Date(enrollment.completed_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  // Check for existing certificate
  const { data: certificate } = useQuery({
    queryKey: ["certificate", enrollment.course_id, user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("certificates")
        .select("*")
        .eq("course_id", enrollment.course_id)
        .eq("user_id", user.id)
        .maybeSingle();
      return data;
    },
  });

  // Issue certificate if not already done
  const issueCert = useMutation({
    mutationFn: async () => {
      const certNumber = `IZY-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const { data, error } = await supabase
        .from("certificates")
        .insert({
          user_id: user.id,
          course_id: enrollment.course_id,
          enrollment_id: enrollment.id,
          certificate_number: certNumber,
          recipient_name: recipientName,
          course_name: enrollment.courses.title,
          instructor_name: enrollment.courses.instructor_name,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["certificate", enrollment.course_id] });
      // Download PDF
      generateCertificatePDF({
        recipientName,
        courseName: enrollment.courses.title,
        completionDate,
        certificateId: data.certificate_number,
        instructorName: enrollment.courses.instructor_name || undefined,
      });
      toast.success("Certificate issued and downloaded!");
    },
    onError: (error) => {
      // If duplicate, just download
      if (String(error).includes("duplicate")) {
        toast.info("Certificate already exists. Downloading...");
      } else {
        toast.error("Failed to issue certificate");
      }
    },
  });

  const handleDownload = () => {
    if (certificate) {
      generateCertificatePDF({
        recipientName: certificate.recipient_name,
        courseName: certificate.course_name,
        completionDate,
        certificateId: certificate.certificate_number,
        instructorName: certificate.instructor_name || undefined,
      });
      toast.success("Certificate downloaded!");
    } else {
      issueCert.mutate();
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-card-hover transition-all duration-300">
      <CardHeader className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Certificate of Completion</CardTitle>
            <CardDescription className="text-primary-foreground/70">
              IZYCOM Consults Ltd
            </CardDescription>
          </div>
          <Award className="w-10 h-10 text-accent" />
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <h3 className="font-semibold text-foreground text-xl mb-4">
          {enrollment.courses.title}
        </h3>

        <div className="space-y-2 text-sm text-muted-foreground mb-6">
          <p>Awarded to: <span className="text-foreground font-medium">{recipientName}</span></p>
          <p>Date: <span className="text-foreground font-medium">{completionDate}</span></p>
          {certificate && (
            <p>Certificate ID: <span className="text-foreground font-mono text-xs">{certificate.certificate_number}</span></p>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            variant="accent"
            className="flex-1 gap-2"
            onClick={handleDownload}
            disabled={issueCert.isPending}
          >
            <Download className="w-4 h-4" />
            {issueCert.isPending ? "Issuing..." : "Download"}
          </Button>
          {certificate && (
            <Button variant="outline" size="icon" asChild>
              <Link to={`/verify/${certificate.certificate_number}`} target="_blank">
                <ExternalLink className="w-4 h-4" />
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CertificateCard;
