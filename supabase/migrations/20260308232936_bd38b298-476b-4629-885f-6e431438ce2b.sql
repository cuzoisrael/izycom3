
-- FIX: Certificates INSERT - require completed enrollment
DROP POLICY IF EXISTS "Users can insert own certificates" ON public.certificates;
CREATE POLICY "Users can insert own certificates"
  ON public.certificates FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM enrollments
      WHERE enrollments.course_id = certificates.course_id
      AND enrollments.user_id = auth.uid()
      AND enrollments.completed_at IS NOT NULL
    )
  );

-- FIX: Enrollments INSERT - require payment for paid courses
DROP POLICY IF EXISTS "Users can enroll themselves" ON public.enrollments;
CREATE POLICY "Users can enroll themselves"
  ON public.enrollments FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND (
      -- Free courses: no payment needed
      EXISTS (SELECT 1 FROM courses WHERE courses.id = enrollments.course_id AND (courses.price IS NULL OR courses.price = 0))
      OR
      -- Paid courses: require completed payment
      EXISTS (SELECT 1 FROM payments WHERE payments.course_id = enrollments.course_id AND payments.user_id = auth.uid() AND payments.status = 'completed')
    )
  );

-- FIX: Analytics events - prevent spoofing
DROP POLICY IF EXISTS "Authenticated users can insert analytics" ON public.analytics_events;
CREATE POLICY "Users can insert own analytics"
  ON public.analytics_events FOR INSERT
  WITH CHECK ((user_id = auth.uid()) OR (user_id IS NULL));

-- FIX: Quiz options - revoke student direct access, force through safe view
DROP POLICY IF EXISTS "Enrolled students can view options" ON public.quiz_options;
