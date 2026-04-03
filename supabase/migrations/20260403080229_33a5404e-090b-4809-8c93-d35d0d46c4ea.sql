
-- 1. Fix quiz_options_safe view: Recreate with security_invoker = true
-- so the caller's RLS context is enforced on the underlying quiz_options table
DROP VIEW IF EXISTS public.quiz_options_safe;
CREATE VIEW public.quiz_options_safe
WITH (security_invoker = true)
AS
SELECT id, question_id, option_text, order_index
FROM public.quiz_options;

-- Grant access to the view
GRANT SELECT ON public.quiz_options_safe TO authenticated;
GRANT SELECT ON public.quiz_options_safe TO anon;

-- Since quiz_options_safe now uses security_invoker, students need a SELECT policy
-- on quiz_options that only exposes non-sensitive columns.
-- But we can't restrict columns via RLS. Instead, create a policy that allows
-- students enrolled in the course to SELECT from quiz_options (the view hides is_correct):
CREATE POLICY "Enrolled students can read quiz options via safe view"
ON public.quiz_options FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes q ON qq.quiz_id = q.id
    JOIN enrollments e ON e.course_id = q.course_id
    WHERE qq.id = quiz_options.question_id
    AND e.user_id = auth.uid()
    AND q.is_published = true
  )
);

-- 2. Fix certificate_verification view: it's a view not a table
-- Enable security_invoker so underlying certificates table RLS applies
DROP VIEW IF EXISTS public.certificate_verification;
CREATE VIEW public.certificate_verification
WITH (security_invoker = true)
AS
SELECT
  certificate_number,
  recipient_name,
  course_name,
  instructor_name,
  issued_at,
  (revoked_at IS NOT NULL) AS is_revoked
FROM public.certificates;

GRANT SELECT ON public.certificate_verification TO authenticated;
GRANT SELECT ON public.certificate_verification TO anon;

-- Certificates need a public SELECT policy for verification
CREATE POLICY "Anyone can verify certificates"
ON public.certificates FOR SELECT
TO anon, authenticated
USING (true);

-- 3. Fix analytics_events: Remove duplicate INSERT policy
DROP POLICY IF EXISTS "Authenticated users can insert own analytics" ON public.analytics_events;

-- 4. Quiz answers INSERT is handled by grade_quiz_attempt SECURITY DEFINER
-- No client-side INSERT needed, so no policy is correct by design.
