import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Banknote, Copy, CheckCircle, Clock } from "lucide-react";

interface BankTransferPaymentProps {
  courseId: string;
  courseName: string;
  price: number;
  onSubmitted: () => void;
}

const BANK_ACCOUNTS = [
  {
    accountName: "IZYCOM CONSULTS LTD",
    accountNumber: "8751087016",
    bankName: "FCMB",
  },
  {
    accountName: "IZYCOM CONSULTS LTD",
    accountNumber: "5600914295",
    bankName: "Fidelity Bank",
  },
];

const BankTransferPayment = ({ courseId, courseName, price, onSubmitted }: BankTransferPaymentProps) => {
  const { user } = useAuth();
  const [referenceNumber, setReferenceNumber] = useState("");
  const [bankName, setBankName] = useState("");
  const [transferDate, setTransferDate] = useState("");

  const { data: existingSubmission } = useQuery({
    queryKey: ["bank-submission", courseId, user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase
        .from("bank_payment_submissions")
        .select("*")
        .eq("course_id", courseId)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in");
      const { error } = await supabase.from("bank_payment_submissions").insert({
        user_id: user.id,
        course_id: courseId,
        amount: price,
        reference_number: referenceNumber,
        bank_name: bankName,
        transfer_date: transferDate,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Transfer proof submitted! We'll verify and confirm shortly.");
      onSubmitted();
    },
    onError: (e) => toast.error(e.message),
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  if (existingSubmission) {
    return (
      <div className="flex items-center gap-2 text-sm p-3 bg-muted rounded-lg">
        {existingSubmission.status === "pending" ? (
          <>
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span>Bank transfer verification pending</span>
          </>
        ) : existingSubmission.status === "verified" ? (
          <>
            <CheckCircle className="w-4 h-4 text-primary" />
            <span>Payment verified — you can now enroll!</span>
          </>
        ) : (
          <span className="text-destructive">Transfer rejected. Please try again or use another method.</span>
        )}
      </div>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Banknote className="w-5 h-5 text-primary" />
          Bank Transfer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Transfer <strong>₦{price.toLocaleString()}</strong> to one of our bank accounts below, then submit the details.
        </p>

        {/* Bank Details */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-4 text-sm">
          <h4 className="font-semibold text-foreground mb-2">Bank Account Details</h4>
          {BANK_ACCOUNTS.map((account, idx) => (
            <div key={idx} className="space-y-1 pb-3 border-b border-border last:border-0 last:pb-0">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Bank:</span>
                <span className="font-medium">{account.bankName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Account Name:</span>
                <span className="font-medium">{account.accountName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Account Number:</span>
                <div className="flex items-center gap-1">
                  <span className="font-mono font-medium">{account.accountNumber}</span>
                  <button onClick={() => copyToClipboard(account.accountNumber)} className="p-1 hover:bg-muted rounded">
                    <Copy className="w-3 h-3 text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground mt-2">
            Reference: <strong>{courseName.slice(0, 20)}-{user?.id?.slice(0, 8)}</strong>
          </p>
        </div>

        {/* Submission Form */}
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="ref">Transaction Reference *</Label>
            <Input id="ref" placeholder="Enter your transfer reference number" value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bank">Your Bank Name</Label>
            <Input id="bank" placeholder="e.g. Chase, Bank of America" value={bankName} onChange={(e) => setBankName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="date">Transfer Date *</Label>
            <Input id="date" type="date" value={transferDate} onChange={(e) => setTransferDate(e.target.value)} />
          </div>
        </div>

        <Button
          variant="hero"
          className="w-full"
          onClick={() => {
            if (!referenceNumber || !transferDate) {
              toast.error("Please fill in the reference number and transfer date");
              return;
            }
            submitMutation.mutate();
          }}
          disabled={submitMutation.isPending}
        >
          {submitMutation.isPending ? "Submitting..." : "Submit Transfer Proof"}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Verification typically takes 1-2 business days
        </p>
      </CardContent>
    </Card>
  );
};

export default BankTransferPayment;
