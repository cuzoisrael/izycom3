
-- Instructor Applications
CREATE TABLE public.instructor_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  bio TEXT,
  expertise TEXT NOT NULL,
  experience_years INTEGER DEFAULT 0,
  portfolio_url TEXT,
  motivation TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.instructor_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can submit own application"
  ON public.instructor_applications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Users can view own application"
  ON public.instructor_applications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_admin(auth.uid()));

CREATE POLICY "Admins can update applications"
  ON public.instructor_applications FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE TRIGGER update_instructor_applications_updated_at
  BEFORE UPDATE ON public.instructor_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Bank Payment Submissions
CREATE TABLE public.bank_payment_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  course_id UUID NOT NULL REFERENCES public.courses(id),
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'USD',
  reference_number TEXT NOT NULL,
  bank_name TEXT,
  transfer_date DATE NOT NULL,
  proof_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.bank_payment_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can submit own bank payment"
  ON public.bank_payment_submissions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Users can view own submissions"
  ON public.bank_payment_submissions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_admin(auth.uid()));

CREATE POLICY "Admins can update submissions"
  ON public.bank_payment_submissions FOR UPDATE
  TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE TRIGGER update_bank_payments_updated_at
  BEFORE UPDATE ON public.bank_payment_submissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
