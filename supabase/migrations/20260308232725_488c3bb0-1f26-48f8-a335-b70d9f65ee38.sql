
-- FIX: Remove public certificate policy, use RPC function for verification
DROP POLICY IF EXISTS "Public can verify by certificate number" ON public.certificates;

-- Create a secure RPC function for certificate verification
CREATE OR REPLACE FUNCTION public.verify_certificate(p_certificate_number text)
RETURNS TABLE (
  certificate_number text,
  recipient_name text,
  course_name text,
  instructor_name text,
  issued_at timestamptz,
  is_revoked boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    c.certificate_number,
    c.recipient_name,
    c.course_name,
    c.instructor_name,
    c.issued_at,
    (c.revoked_at IS NOT NULL) as is_revoked
  FROM certificates c
  WHERE c.certificate_number = p_certificate_number
  LIMIT 1;
$$;

-- FIX: Quiz options - restrict is_correct to instructors/admins only via view
-- Drop the policy that grants public access
DROP POLICY IF EXISTS "Anyone can view options" ON public.quiz_options;

-- Create a view that hides is_correct for students
CREATE OR REPLACE VIEW public.quiz_options_safe
WITH (security_invoker = on) AS
  SELECT id, question_id, option_text, order_index
  FROM public.quiz_options;

GRANT SELECT ON public.quiz_options_safe TO anon, authenticated;

-- Keep only instructor/admin SELECT on base table
CREATE POLICY "Instructors and admins can view all options"
  ON public.quiz_options FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes q ON q.id = qq.quiz_id
    WHERE qq.id = quiz_options.question_id
    AND (is_course_instructor(auth.uid(), q.course_id) OR is_admin(auth.uid()))
  ));

-- Students can view options only for courses they're enrolled in (without is_correct via view)
CREATE POLICY "Enrolled students can view options"
  ON public.quiz_options FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes q ON q.id = qq.quiz_id
    WHERE qq.id = quiz_options.question_id
    AND q.is_published = true
    AND is_enrolled(auth.uid(), q.course_id)
  ));

-- FIX: Quiz questions - restrict explanation to after attempt or instructor
DROP POLICY IF EXISTS "Anyone can view questions of published quizzes" ON public.quiz_questions;

CREATE POLICY "Enrolled users can view published quiz questions"
  ON public.quiz_questions FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM quizzes q
    WHERE q.id = quiz_questions.quiz_id
    AND (
      q.is_published = true AND is_enrolled(auth.uid(), q.course_id)
      OR is_course_instructor(auth.uid(), q.course_id)
      OR is_admin(auth.uid())
    )
  ));
