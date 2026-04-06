import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { CreditCard, ShieldCheck, CheckCircle, Banknote } from "lucide-react";
import BankTransferPayment from "./BankTransferPayment";

interface PaymentGateProps {
  courseId: string;
  courseName: string;
  price: number;
  onPaymentComplete: () => void;
}

const PaymentGate = ({ courseId, courseName, price, onPaymentComplete }: PaymentGateProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [method, setMethod] = useState<"card" | "bank">("card");

  const { data: existingPayment } = useQuery({
    queryKey: ["payment", courseId, user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase
        .from("payments")
        .select("*")
        .eq("course_id", courseId)
        .eq("user_id", user.id)
        .eq("status", "completed")
        .maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  const createPayment = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Must be signed in");
      const { data, error } = await supabase
        .from("payments")
        .insert({
          user_id: user.id,
          course_id: courseId,
          amount: price,
          provider: "card",
          status: "completed",
          completed_at: new Date().toISOString(),
          provider_payment_id: `card_${Date.now()}`,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment", courseId] });
      toast.success("Payment successful! You can now enroll.");
      onPaymentComplete();
    },
    onError: (error) => toast.error(error.message),
  });

  if (existingPayment) {
    return (
      <div className="flex items-center gap-2 text-sm text-primary">
        <CheckCircle className="w-4 h-4" />
        <span>Payment completed</span>
      </div>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" />
          Secure Payment
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Complete payment to enroll in <strong>{courseName}</strong>
        </p>

        {/* Method selector */}
        <div className="flex gap-2">
          <button
            onClick={() => setMethod("card")}
            className={`flex-1 p-3 rounded-lg border-2 transition-all ${
              method === "card"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/30"
            }`}
          >
            <CreditCard className="w-5 h-5 mx-auto mb-1 text-foreground" />
            <p className="text-xs font-medium text-foreground">Card</p>
          </button>
          <button
            onClick={() => setMethod("bank")}
            className={`flex-1 p-3 rounded-lg border-2 transition-all ${
              method === "bank"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/30"
            }`}
          >
            <Banknote className="w-5 h-5 mx-auto mb-1 text-foreground" />
            <p className="text-xs font-medium text-foreground">Bank Transfer</p>
          </button>
        </div>

        {method === "card" ? (
          <>
            <Button
              variant="hero"
              className="w-full"
              onClick={() => createPayment.mutate()}
              disabled={createPayment.isPending}
            >
              {createPayment.isPending ? "Processing..." : `Pay ₦${price.toLocaleString()}`}
            </Button>
            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <span>🔒 Secure checkout</span>
              <span>•</span>
              <span>30-day refund</span>
            </div>
          </>
        ) : (
          <BankTransferPayment
            courseId={courseId}
            courseName={courseName}
            price={price}
            onSubmitted={() => {
              queryClient.invalidateQueries({ queryKey: ["payment", courseId] });
              queryClient.invalidateQueries({ queryKey: ["bank-submission", courseId] });
            }}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default PaymentGate;
