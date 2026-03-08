import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Award, CheckCircle, XCircle, Calendar, User, BookOpen, ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

const CertificateVerify = () => {
  const { certificateNumber } = useParams();

  const { data: certificate, isLoading, error } = useQuery({
    queryKey: ["certificate-verify", certificateNumber],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("certificate_verification" as any)
        .select("*")
        .eq("certificate_number", certificateNumber)
        .maybeSingle();

      if (error) throw error;
      return data as any;
    },
    enabled: !!certificateNumber,
  });

  const isValid = certificate && !certificate.revoked_at;
  const isRevoked = certificate && certificate.revoked_at;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <section className="pt-28 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-8">
            <ShieldCheck className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-foreground">Certificate Verification</h1>
            <p className="text-muted-foreground mt-2">
              Verify the authenticity of an IZYCOM certificate
            </p>
          </div>

          {isLoading ? (
            <Card>
              <CardContent className="p-8 space-y-4">
                <Skeleton className="h-8 w-3/4 mx-auto" />
                <Skeleton className="h-6 w-1/2 mx-auto" />
                <Skeleton className="h-32 w-32 mx-auto rounded" />
              </CardContent>
            </Card>
          ) : !certificate ? (
            <Card className="border-destructive/50">
              <CardContent className="p-8 text-center">
                <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground mb-2">Certificate Not Found</h2>
                <p className="text-muted-foreground">
                  No certificate with ID <span className="font-mono font-bold">{certificateNumber}</span> was found.
                  Please check the certificate number and try again.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className={isRevoked ? "border-destructive/50" : "border-primary/30"}>
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  {isValid ? (
                    <>
                      <CheckCircle className="w-16 h-16 text-primary mx-auto mb-3" />
                      <Badge className="bg-primary text-primary-foreground text-lg px-4 py-1">
                        ✓ Valid Certificate
                      </Badge>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-16 h-16 text-destructive mx-auto mb-3" />
                      <Badge variant="destructive" className="text-lg px-4 py-1">
                        ✗ Revoked Certificate
                      </Badge>
                      {certificate.revoked_reason && (
                        <p className="text-sm text-destructive mt-2">
                          Reason: {certificate.revoked_reason}
                        </p>
                      )}
                    </>
                  )}
                </div>

                <div className="bg-muted/50 rounded-xl p-6 space-y-4 mb-6">
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-accent flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Certificate ID</p>
                      <p className="font-mono font-bold text-foreground">{certificate.certificate_number}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-primary flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Awarded To</p>
                      <p className="font-semibold text-foreground">{certificate.recipient_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-primary flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Course</p>
                      <p className="font-semibold text-foreground">{certificate.course_name}</p>
                    </div>
                  </div>
                  {certificate.instructor_name && (
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-sm text-muted-foreground">Instructor</p>
                        <p className="text-foreground">{certificate.instructor_name}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-primary flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Date Issued</p>
                      <p className="text-foreground">
                        {new Date(certificate.issued_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="bg-card p-4 rounded-xl border border-border">
                    <QRCodeSVG
                      value={`${window.location.origin}/verify/${certificate.certificate_number}`}
                      size={120}
                      level="M"
                    />
                  </div>
                </div>

                <p className="text-center text-xs text-muted-foreground mt-4">
                  Issued by IZYCOM Consults Ltd • portal.izycom.org
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default CertificateVerify;
