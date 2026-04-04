import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { CheckCircle, XCircle, Eye, Clock, Search } from "lucide-react";

const InstructorApplications = () => {
  const { logAudit } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["instructor-applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("instructor_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (app: any) => {
      // Update application status
      const { error: appError } = await supabase
        .from("instructor_applications")
        .update({ status: "approved", reviewed_at: new Date().toISOString() })
        .eq("id", app.id);
      if (appError) throw appError;

      // Grant instructor role
      const { error: roleError } = await supabase
        .from("user_roles")
        .update({ role: "instructor" })
        .eq("user_id", app.user_id);
      if (roleError) throw roleError;
    },
    onSuccess: async (_, app) => {
      await logAudit("instructor_approved", "instructor_application", app.id, { applicant_name: app.full_name });
      queryClient.invalidateQueries({ queryKey: ["instructor-applications"] });
      toast.success(`${app.full_name} has been approved as an instructor!`);
      setSelectedApp(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ app, reason }: { app: any; reason: string }) => {
      const { error } = await supabase
        .from("instructor_applications")
        .update({ status: "rejected", rejection_reason: reason, reviewed_at: new Date().toISOString() })
        .eq("id", app.id);
      if (error) throw error;
    },
    onSuccess: async (_, { app }) => {
      await logAudit("instructor_rejected", "instructor_application", app.id, { applicant_name: app.full_name });
      queryClient.invalidateQueries({ queryKey: ["instructor-applications"] });
      toast.success(`Application from ${app.full_name} has been rejected.`);
      setRejectDialogOpen(false);
      setSelectedApp(null);
      setRejectReason("");
    },
    onError: (e) => toast.error(e.message),
  });

  const filtered = applications.filter((a: any) =>
    a.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    a.expertise?.toLowerCase().includes(search.toLowerCase())
  );

  const statusBadge = (status: string) => {
    const config: Record<string, { variant: "default" | "secondary" | "destructive"; icon: any }> = {
      pending: { variant: "secondary", icon: Clock },
      approved: { variant: "default", icon: CheckCircle },
      rejected: { variant: "destructive", icon: XCircle },
    };
    const c = config[status] || config.pending;
    const Icon = c.icon;
    return <Badge variant={c.variant}><Icon className="w-3 h-3 mr-1" />{status}</Badge>;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Instructor Applications</h1>
          <p className="text-muted-foreground">Review and approve instructor applications</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Search applications..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
              </div>
              <Badge variant="outline">{applications.filter((a: any) => a.status === "pending").length} pending</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Expertise</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((app: any) => (
                    <TableRow key={app.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{app.full_name}</p>
                          <p className="text-sm text-muted-foreground">{app.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>{app.expertise}</TableCell>
                      <TableCell>{app.experience_years} years</TableCell>
                      <TableCell>{statusBadge(app.status)}</TableCell>
                      <TableCell>{new Date(app.created_at).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" variant="outline" onClick={() => setSelectedApp(app)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          {app.status === "pending" && (
                            <>
                              <Button size="sm" variant="default" onClick={() => approveMutation.mutate(app)} disabled={approveMutation.isPending}>
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => { setSelectedApp(app); setRejectDialogOpen(true); }}>
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No applications found</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* View Application Dialog */}
        <Dialog open={!!selectedApp && !rejectDialogOpen} onOpenChange={() => setSelectedApp(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Application Details</DialogTitle>
              <DialogDescription>Review the instructor application</DialogDescription>
            </DialogHeader>
            {selectedApp && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="text-muted-foreground">Name:</span> <strong>{selectedApp.full_name}</strong></div>
                  <div><span className="text-muted-foreground">Email:</span> <strong>{selectedApp.email}</strong></div>
                  <div><span className="text-muted-foreground">Expertise:</span> <strong>{selectedApp.expertise}</strong></div>
                  <div><span className="text-muted-foreground">Experience:</span> <strong>{selectedApp.experience_years} years</strong></div>
                </div>
                {selectedApp.bio && <div><p className="text-sm text-muted-foreground">Bio</p><p className="text-sm">{selectedApp.bio}</p></div>}
                {selectedApp.motivation && <div><p className="text-sm text-muted-foreground">Motivation</p><p className="text-sm">{selectedApp.motivation}</p></div>}
                {selectedApp.portfolio_url && (
                  <div><p className="text-sm text-muted-foreground">Portfolio</p>
                    <a href={selectedApp.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">{selectedApp.portfolio_url}</a>
                  </div>
                )}
                {selectedApp.status === "pending" && (
                  <DialogFooter>
                    <Button variant="destructive" onClick={() => setRejectDialogOpen(true)}>Reject</Button>
                    <Button onClick={() => approveMutation.mutate(selectedApp)} disabled={approveMutation.isPending}>
                      {approveMutation.isPending ? "Approving..." : "Approve"}
                    </Button>
                  </DialogFooter>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Reject Dialog */}
        <Dialog open={rejectDialogOpen} onOpenChange={() => { setRejectDialogOpen(false); setRejectReason(""); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Application</DialogTitle>
              <DialogDescription>Provide a reason for rejection (optional)</DialogDescription>
            </DialogHeader>
            <Textarea placeholder="Reason for rejection..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
            <DialogFooter>
              <Button variant="outline" onClick={() => { setRejectDialogOpen(false); setRejectReason(""); }}>Cancel</Button>
              <Button variant="destructive" onClick={() => rejectMutation.mutate({ app: selectedApp, reason: rejectReason })} disabled={rejectMutation.isPending}>
                {rejectMutation.isPending ? "Rejecting..." : "Confirm Reject"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default InstructorApplications;
