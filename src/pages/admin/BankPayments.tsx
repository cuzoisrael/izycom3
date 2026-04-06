import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { CheckCircle, XCircle, Clock, Search, Banknote } from "lucide-react";

const BankPayments = () => {
  const { logAudit } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: submissions = [], isLoading } = useQuery({
    queryKey: ["bank-payment-submissions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bank_payment_submissions")
        .select("*, courses(title)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (sub: any) => {
      // Verify the bank payment
      const { error: subError } = await supabase
        .from("bank_payment_submissions")
        .update({ status: "verified", reviewed_at: new Date().toISOString() })
        .eq("id", sub.id);
      if (subError) throw subError;

      // Create a completed payment record so user can enroll
      const { error: payError } = await supabase
        .from("payments")
        .insert({
          user_id: sub.user_id,
          course_id: sub.course_id,
          amount: sub.amount,
          provider: "bank_transfer",
          status: "completed",
          completed_at: new Date().toISOString(),
          provider_payment_id: `bank_${sub.reference_number}`,
        });
      if (payError) throw payError;
    },
    onSuccess: async (_, sub) => {
      await logAudit("bank_payment_verified", "bank_payment", sub.id, { reference: sub.reference_number });
      queryClient.invalidateQueries({ queryKey: ["bank-payment-submissions"] });
      toast.success("Payment verified! User can now enroll.");
    },
    onError: (e) => toast.error(e.message),
  });

  const rejectMutation = useMutation({
    mutationFn: async (sub: any) => {
      const { error } = await supabase
        .from("bank_payment_submissions")
        .update({ status: "rejected", reviewed_at: new Date().toISOString() })
        .eq("id", sub.id);
      if (error) throw error;
    },
    onSuccess: async (_, sub) => {
      await logAudit("bank_payment_rejected", "bank_payment", sub.id, { reference: sub.reference_number });
      queryClient.invalidateQueries({ queryKey: ["bank-payment-submissions"] });
      toast.success("Payment submission rejected.");
    },
    onError: (e) => toast.error(e.message),
  });

  const filtered = submissions.filter((s: any) =>
    s.reference_number?.toLowerCase().includes(search.toLowerCase()) ||
    s.bank_name?.toLowerCase().includes(search.toLowerCase())
  );

  const statusBadge = (status: string) => {
    const config: Record<string, { variant: "default" | "secondary" | "destructive"; icon: any }> = {
      pending: { variant: "secondary", icon: Clock },
      verified: { variant: "default", icon: CheckCircle },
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
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Banknote className="w-8 h-8" /> Bank Payments
          </h1>
          <p className="text-muted-foreground">Verify bank transfer payment submissions</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Search by reference..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
              </div>
              <Badge variant="outline">{submissions.filter((s: any) => s.status === "pending").length} pending</Badge>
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
                    <TableHead>Course</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Bank</TableHead>
                    <TableHead>Transfer Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((sub: any) => (
                    <TableRow key={sub.id}>
                      <TableCell className="font-medium">{(sub as any).courses?.title || "Unknown"}</TableCell>
                      <TableCell>₦{Number(sub.amount).toLocaleString()}</TableCell>
                      <TableCell className="font-mono text-sm">{sub.reference_number}</TableCell>
                      <TableCell>{sub.bank_name || "-"}</TableCell>
                      <TableCell>{new Date(sub.transfer_date).toLocaleDateString()}</TableCell>
                      <TableCell>{statusBadge(sub.status)}</TableCell>
                      <TableCell className="text-right">
                        {sub.status === "pending" && (
                          <div className="flex gap-2 justify-end">
                            <Button size="sm" onClick={() => verifyMutation.mutate(sub)} disabled={verifyMutation.isPending}>
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => rejectMutation.mutate(sub)} disabled={rejectMutation.isPending}>
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No submissions found</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default BankPayments;
