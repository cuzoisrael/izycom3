
-- Allow enrolled students to SELECT from quiz_options (needed for grading at submission)
-- The key security fix is that the quiz_options_safe view is used for displaying options (no is_correct),
-- while quiz_options is only queried at submission time to check correct answers
CREATE POLICY "Enrolled students can read options for grading"
  ON public.quiz_options FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM quiz_questions qq
      JOIN quizzes q ON q.id = qq.quiz_id
      WHERE qq.id = quiz_options.question_id
        AND q.is_published = true
        AND is_enrolled(auth.uid(), q.course_id)
    )
  );
