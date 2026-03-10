
-- Fix 1: Remove the "Enrolled students can read options for grading" policy 
-- Students should ONLY use quiz_options_safe view, never access quiz_options directly
DROP POLICY IF EXISTS "Enrolled students can read options for grading" ON public.quiz_options;

-- Fix 2: Restrict payment INSERT to only allow 'pending' status
DROP POLICY IF EXISTS "Users can create own payments" ON public.payments;
CREATE POLICY "Users can create own payments"
  ON public.payments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pending');
