
-- Re-add enrolled student access to quiz_options since client-side grading needs is_correct
-- TODO: Move grading to server-side edge function for full security
CREATE POLICY "Enrolled students can view quiz options"
  ON public.quiz_options FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes q ON q.id = qq.quiz_id
    WHERE qq.id = quiz_options.question_id
    AND q.is_published = true
    AND is_enrolled(auth.uid(), q.course_id)
  ));
