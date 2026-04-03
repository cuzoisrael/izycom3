
-- 1. Fix certificates: Replace open SELECT with function-based lookup only
DROP POLICY IF EXISTS "Anyone can verify certificates" ON public.certificates;

-- Users can view their own certificates
CREATE POLICY "Users can view own certificates"
ON public.certificates FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Admins can view all certificates
CREATE POLICY "Admins can view all certificates"
ON public.certificates FOR SELECT
TO authenticated
USING (public.is_admin(auth.uid()));

-- Public verification goes through verify_certificate SECURITY DEFINER function
-- No public SELECT policy needed on the base table

-- 2. Fix quiz_options: Remove enrolled student SELECT on base table
-- Students should ONLY access via quiz_options_safe view
-- The view now uses security_invoker=true, so it needs the base table policy.
-- Instead, recreate the view WITHOUT security_invoker so it uses owner privileges
-- (which bypass RLS) but only exposes safe columns
DROP POLICY IF EXISTS "Enrolled students can read quiz options via safe view" ON public.quiz_options;

DROP VIEW IF EXISTS public.quiz_options_safe;
CREATE VIEW public.quiz_options_safe AS
SELECT id, question_id, option_text, order_index
FROM public.quiz_options;

-- This view runs as the owner (superuser), bypassing RLS on quiz_options
-- but only exposes safe columns (no is_correct)
GRANT SELECT ON public.quiz_options_safe TO authenticated;
REVOKE SELECT ON public.quiz_options_safe FROM anon;

-- 3. Fix quiz_answers: No INSERT policy needed
-- grade_quiz_attempt is SECURITY DEFINER and handles all inserts
-- With RLS enabled and no INSERT policy, direct inserts are blocked. Correct by design.

-- Also fix certificate_verification view: recreate without security_invoker
-- since we want public verification via the view
DROP VIEW IF EXISTS public.certificate_verification;
CREATE VIEW public.certificate_verification AS
SELECT
  certificate_number,
  recipient_name,
  course_name,
  instructor_name,
  issued_at,
  (revoked_at IS NOT NULL) AS is_revoked
FROM public.certificates;

-- Public can read the verification view (owner-privilege, bypasses RLS)
GRANT SELECT ON public.certificate_verification TO authenticated;
GRANT SELECT ON public.certificate_verification TO anon;
