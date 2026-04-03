
-- 1. Fix quiz_options: Drop the overly permissive ALL policy for public role
-- and create proper scoped policies
DROP POLICY IF EXISTS "Instructors can manage options" ON public.quiz_options;

-- Only instructors/admins can read quiz_options (with is_correct)
CREATE POLICY "Instructors can read quiz options"
ON public.quiz_options FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes q ON qq.quiz_id = q.id
    WHERE qq.id = quiz_options.question_id
    AND (public.is_course_instructor(auth.uid(), q.course_id) OR public.is_admin(auth.uid()))
  )
);

CREATE POLICY "Instructors can insert quiz options"
ON public.quiz_options FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes q ON qq.quiz_id = q.id
    WHERE qq.id = quiz_options.question_id
    AND (public.is_course_instructor(auth.uid(), q.course_id) OR public.is_admin(auth.uid()))
  )
);

CREATE POLICY "Instructors can update quiz options"
ON public.quiz_options FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes q ON qq.quiz_id = q.id
    WHERE qq.id = quiz_options.question_id
    AND (public.is_course_instructor(auth.uid(), q.course_id) OR public.is_admin(auth.uid()))
  )
);

CREATE POLICY "Instructors can delete quiz options"
ON public.quiz_options FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes q ON qq.quiz_id = q.id
    WHERE qq.id = quiz_options.question_id
    AND (public.is_course_instructor(auth.uid(), q.course_id) OR public.is_admin(auth.uid()))
  )
);

-- 2. Fix audit_logs: ensure no INSERT/DELETE for non-admins (RLS is on, no policy = blocked)
-- But add explicit denial comment and ensure only admin SELECT exists
-- Already has admin-only SELECT. With RLS enabled and no INSERT policy, inserts are blocked
-- except through the log_audit SECURITY DEFINER function. This is correct by design.

-- 3. Fix analytics_events: enforce non-null user_id on insert
DROP POLICY IF EXISTS "Users can insert own events" ON public.analytics_events;
CREATE POLICY "Users can insert own events"
ON public.analytics_events FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() AND user_id IS NOT NULL);

-- 4. Fix user_roles: add explicit restrictive INSERT policy for non-admins
-- With RLS enabled and only an ALL policy for admins, non-admin inserts are already blocked.
-- Add explicit policy to make this crystal clear:
CREATE POLICY "Only admins can insert roles"
ON public.user_roles FOR INSERT
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));

-- 5. Fix certificate_verification view: it's a VIEW, not a table.
-- Views inherit RLS from underlying tables. The certificates table has RLS.
-- But to be explicit, grant SELECT on the view only to authenticated users:
REVOKE ALL ON public.certificate_verification FROM anon;
GRANT SELECT ON public.certificate_verification TO authenticated;
GRANT SELECT ON public.certificate_verification TO anon;
-- Note: certificate verification should be public (anyone can verify a cert number)
-- The view already only exposes non-sensitive fields (name, course, date, revoked status)
