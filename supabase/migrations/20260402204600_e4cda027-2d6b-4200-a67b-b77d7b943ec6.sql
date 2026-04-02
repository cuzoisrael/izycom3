
-- Fix 1: compliance_task_completions - restrict SELECT to own records + admins
DROP POLICY IF EXISTS "Authenticated users can view completions" ON public.compliance_task_completions;
DROP POLICY IF EXISTS "Users can view all completions" ON public.compliance_task_completions;

CREATE POLICY "Users can view own completions"
ON public.compliance_task_completions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.is_admin_or_above(auth.uid()));

-- Fix 2: quiz_options - fix enrollment check for students
DROP POLICY IF EXISTS "Enrolled students can view quiz options" ON public.quiz_options;

CREATE POLICY "Enrolled students can view quiz options"
ON public.quiz_options
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM quiz_questions qq
    JOIN quizzes qz ON qq.quiz_id = qz.id
    WHERE qq.id = quiz_options.question_id
    AND (
      public.is_enrolled(auth.uid(), qz.course_id)
      OR public.is_course_instructor(auth.uid(), qz.course_id)
      OR public.is_admin_or_above(auth.uid())
    )
  )
);

-- Fix 3: Make course-materials bucket private
UPDATE storage.buckets SET public = false WHERE id = 'course-materials';

-- Drop overly permissive SELECT policy on course-materials
DROP POLICY IF EXISTS "Public can view course materials" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view course materials" ON storage.objects;

-- Create restrictive SELECT policy
CREATE POLICY "Enrolled users can view course materials"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'course-materials'
  AND (
    public.is_admin_or_above(auth.uid())
    OR EXISTS (
      SELECT 1 FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.user_id = auth.uid()
      AND (storage.foldername(name))[1] = c.id::text
    )
    OR EXISTS (
      SELECT 1 FROM courses c
      WHERE c.instructor_id = auth.uid()
      AND (storage.foldername(name))[1] = c.id::text
    )
  )
);
