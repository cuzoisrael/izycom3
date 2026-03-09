
-- Fix 1: Restrict profiles to authenticated users only
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;
CREATE POLICY "Authenticated users can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

-- Fix 2: Restrict course_reviews to authenticated users only
DROP POLICY IF EXISTS "Authenticated users can view reviews" ON public.course_reviews;
CREATE POLICY "Authenticated users can view reviews"
  ON public.course_reviews FOR SELECT
  TO authenticated
  USING (true);

-- Fix 3: Drop the student-facing quiz_options SELECT policy that exposes is_correct
DROP POLICY IF EXISTS "Enrolled students can view quiz options" ON public.quiz_options;

-- Create a policy that uses the safe view approach - students query quiz_options_safe instead
CREATE POLICY "Enrolled students can view quiz options"
  ON public.quiz_options FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM quiz_questions qq
      JOIN quizzes q ON q.id = qq.quiz_id
      WHERE qq.id = quiz_options.question_id
        AND q.is_published = true
        AND (is_course_instructor(auth.uid(), q.course_id) OR is_admin(auth.uid()))
    )
  );
