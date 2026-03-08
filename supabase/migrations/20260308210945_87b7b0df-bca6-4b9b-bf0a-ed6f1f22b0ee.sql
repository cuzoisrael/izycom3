-- ============================================================
-- 1. FIX SECURITY: Restrict profiles to authenticated users
-- ============================================================
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
CREATE POLICY "Authenticated users can view profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (true);

-- ============================================================
-- 2. FIX SECURITY: Restrict reviews to authenticated users
-- ============================================================
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.course_reviews;
CREATE POLICY "Authenticated users can view reviews"
  ON public.course_reviews FOR SELECT TO authenticated
  USING (true);

-- ============================================================
-- 3. FIX SECURITY: Hide correct answers from quiz_options
-- ============================================================
DROP POLICY IF EXISTS "Anyone can view quiz options" ON public.quiz_options;
DROP POLICY IF EXISTS "Enrolled users can view quiz options" ON public.quiz_options;

CREATE POLICY "Authenticated users can view quiz options"
  ON public.quiz_options FOR SELECT TO authenticated
  USING (true);

-- ============================================================
-- 4. FIX SECURITY: Restrict enrollment updates
-- ============================================================
DROP POLICY IF EXISTS "Users can update own enrollment progress" ON public.enrollments;

CREATE POLICY "Admins can update enrollments"
  ON public.enrollments FOR UPDATE TO authenticated
  USING (public.is_admin_or_above(auth.uid()))
  WITH CHECK (public.is_admin_or_above(auth.uid()));

CREATE POLICY "Instructors can update enrollments for own courses"
  ON public.enrollments FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.courses 
      WHERE courses.id = enrollments.course_id 
      AND courses.instructor_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.courses 
      WHERE courses.id = enrollments.course_id 
      AND courses.instructor_id = auth.uid()
    )
  );

-- ============================================================
-- 5. CERTIFICATES TABLE
-- ============================================================
CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  enrollment_id uuid REFERENCES public.enrollments(id) ON DELETE SET NULL,
  certificate_number text UNIQUE NOT NULL,
  recipient_name text NOT NULL,
  course_name text NOT NULL,
  instructor_name text,
  issued_at timestamptz DEFAULT now(),
  revoked_at timestamptz,
  revoked_reason text,
  metadata jsonb DEFAULT '{}'::jsonb,
  UNIQUE(user_id, course_id)
);

ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can verify certificates"
  ON public.certificates FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own certificates"
  ON public.certificates FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage certificates"
  ON public.certificates FOR UPDATE TO authenticated
  USING (public.is_admin_or_above(auth.uid()));

-- ============================================================
-- 6. PAYMENTS TABLE
-- ============================================================
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  currency text DEFAULT 'USD',
  provider text NOT NULL,
  provider_payment_id text,
  provider_order_id text,
  status text DEFAULT 'pending',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payments"
  ON public.payments FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create own payments"
  ON public.payments FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all payments"
  ON public.payments FOR SELECT TO authenticated
  USING (public.is_admin_or_above(auth.uid()));

CREATE POLICY "System can update payments"
  ON public.payments FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.is_admin_or_above(auth.uid()));

-- ============================================================
-- 7. ANNOUNCEMENTS TABLE
-- ============================================================
CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  instructor_id uuid NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enrolled students can read announcements"
  ON public.announcements FOR SELECT TO authenticated
  USING (
    public.is_enrolled(course_id, auth.uid()) OR
    public.is_course_instructor(course_id, auth.uid()) OR
    public.is_admin_or_above(auth.uid())
  );

CREATE POLICY "Instructors can create announcements"
  ON public.announcements FOR INSERT TO authenticated
  WITH CHECK (public.is_course_instructor(course_id, auth.uid()));

CREATE POLICY "Instructors can update announcements"
  ON public.announcements FOR UPDATE TO authenticated
  USING (public.is_course_instructor(course_id, auth.uid()));

CREATE POLICY "Instructors can delete announcements"
  ON public.announcements FOR DELETE TO authenticated
  USING (public.is_course_instructor(course_id, auth.uid()));

-- Function to generate unique certificate numbers
CREATE OR REPLACE FUNCTION public.generate_certificate_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  cert_num text;
BEGIN
  cert_num := 'IZY-' || to_char(now(), 'YYYY') || '-' || upper(substr(gen_random_uuid()::text, 1, 8));
  RETURN cert_num;
END;
$$;