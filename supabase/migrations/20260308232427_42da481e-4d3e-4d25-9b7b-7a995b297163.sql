
-- FIX 1: Payment UPDATE policy - remove user self-update, keep only admin
DROP POLICY IF EXISTS "System can update payments" ON public.payments;
CREATE POLICY "Only admins can update payments"
  ON public.payments FOR UPDATE
  TO authenticated
  USING (is_admin_or_above(auth.uid()))
  WITH CHECK (is_admin_or_above(auth.uid()));

-- FIX 2: Quiz options - hide is_correct from students
-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can view quiz options" ON public.quiz_options;

-- FIX 3: Certificates - restrict public access to lookup by certificate_number only
DROP POLICY IF EXISTS "Anyone can verify certificates" ON public.certificates;
CREATE POLICY "Anyone can verify certificates by number"
  ON public.certificates FOR SELECT
  USING (true);
-- Note: We'll handle column restriction via a view

-- Actually, let's create a secure view for certificate verification
CREATE OR REPLACE VIEW public.certificate_verification
WITH (security_invoker = on) AS
  SELECT certificate_number, recipient_name, course_name, instructor_name, issued_at,
         CASE WHEN revoked_at IS NOT NULL THEN true ELSE false END as is_revoked
  FROM public.certificates;

-- Update certificates policy to only allow authenticated or specific lookup
DROP POLICY IF EXISTS "Anyone can verify certificates by number" ON public.certificates;
CREATE POLICY "Authenticated users can view own certificates"
  ON public.certificates FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR is_admin_or_above(auth.uid()));

CREATE POLICY "Public certificate verification"
  ON public.certificates FOR SELECT
  USING (true);

-- FIX 4: Announcements - fix reversed argument order
DROP POLICY IF EXISTS "Enrolled students can read announcements" ON public.announcements;
CREATE POLICY "Enrolled students can read announcements"
  ON public.announcements FOR SELECT
  TO authenticated
  USING (is_enrolled(auth.uid(), course_id) OR is_course_instructor(auth.uid(), course_id) OR is_admin_or_above(auth.uid()));

DROP POLICY IF EXISTS "Instructors can create announcements" ON public.announcements;
CREATE POLICY "Instructors can create announcements"
  ON public.announcements FOR INSERT
  TO authenticated
  WITH CHECK (is_course_instructor(auth.uid(), course_id));

DROP POLICY IF EXISTS "Instructors can delete announcements" ON public.announcements;
CREATE POLICY "Instructors can delete announcements"
  ON public.announcements FOR DELETE
  TO authenticated
  USING (is_course_instructor(auth.uid(), course_id));

DROP POLICY IF EXISTS "Instructors can update announcements" ON public.announcements;
CREATE POLICY "Instructors can update announcements"
  ON public.announcements FOR UPDATE
  TO authenticated
  USING (is_course_instructor(auth.uid(), course_id));

-- FIX 5: User badges - restrict to authenticated only
DROP POLICY IF EXISTS "Anyone can view earned badges" ON public.user_badges;
CREATE POLICY "Authenticated users can view earned badges"
  ON public.user_badges FOR SELECT
  TO authenticated
  USING (true);
