import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { generateCertificatePDF } from "@/lib/generateCertificate";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, ExternalLink, AlertTriangle } from "lucide-react";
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

  // Check if course has quizzes and if student passed all of them
  const { data: quizStatus } = useQuery({
    queryKey: ["quiz-pass-status", enrollment.course_id, user.id],
    queryFn: async () => {
      const { data: quizzes } = await supabase
        .from("quizzes")
        .select("id")
        .eq("course_id", enrollment.course_id)
        .eq("is_published", true);

      if (!quizzes || quizzes.length === 0) {
        return { hasQuizzes: false, allPassed: true, total: 0, passed: 0 };
      }

      const quizIds = quizzes.map(q => q.id);
      const { data: attempts } = await supabase
        .from("quiz_attempts")
        .select("quiz_id, passed")
        .eq("user_id", user.id)
        .in("quiz_id", quizIds)
        .eq("passed", true);

      const passedQuizIds = new Set(attempts?.map(a => a.quiz_id) || []);
      const allPassed = quizIds.every(id => passedQuizIds.has(id));

      return { hasQuizzes: true, allPassed, total: quizIds.length, passed: passedQuizIds.size };
    },
  });

  const canIssueCertificate = quizStatus?.allPassed !== false;

  const issueCert = useMutation({
    mutationFn: async () => {
      if (!canIssueCertificate) throw new Error("You must pass all quizzes before receiving a certificate.");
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
      generateCertificatePDF({
        recipientName,
        courseName: enrollment.courses.title,
        completionDate,
        certificateId: data.certificate_number,
        instructorName: enrollment.courses.instructor_name || undefined,
      });
      toast.success("Certificate issued and downloaded!");

      // Send certificate notification email
      supabase.functions.invoke("send-enrollment-email", {
        body: {
          type: "completion",
          courseId: enrollment.course_id,
          courseName: enrollment.courses.title,
          userEmail: user.email,
          userName: recipientName,
        },
      }).catch((err) => console.error("Failed to send certificate email:", err));
    },
    onError: (error) => {
      if (String(error).includes("duplicate")) {
        toast.info("Certificate already exists. Downloading...");
      } else {
        toast.error(error.message || "Failed to issue certificate");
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

        {/* Quiz requirement warning */}
        {!canIssueCertificate && !certificate && (
          <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-800 dark:text-amber-200">Quiz Required</p>
              <p className="text-amber-700 dark:text-amber-300">
                You must pass all course quizzes before receiving your certificate.
                {quizStatus?.hasQuizzes && (
                  <span className="block mt-1">Progress: {quizStatus.passed}/{quizStatus.total} quizzes passed</span>
                )}
              </p>
              <Button variant="outline" size="sm" className="mt-2" asChild>
                <Link to={`/course/${enrollment.course_id}`}>Go to Course Quizzes</Link>
              </Button>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="accent"
            className="flex-1 gap-2"
            onClick={handleDownload}
            disabled={issueCert.isPending || (!canIssueCertificate && !certificate)}
          >
            <Download className="w-4 h-4" />
            {issueCert.isPending ? "Issuing..." : !canIssueCertificate && !certificate ? "Pass Quizzes First" : "Download"}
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