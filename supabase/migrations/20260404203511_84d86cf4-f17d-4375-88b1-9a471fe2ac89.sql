
-- =============================================
-- 1. INSTRUCTOR COURSE MANAGEMENT POLICIES
-- =============================================

-- Instructors can INSERT their own courses
CREATE POLICY "Instructors can create courses"
ON public.courses
FOR INSERT
TO authenticated
WITH CHECK (
  is_instructor(auth.uid()) AND instructor_id = auth.uid()
);

-- Instructors can UPDATE their own courses
CREATE POLICY "Instructors can update own courses"
ON public.courses
FOR UPDATE
TO authenticated
USING (instructor_id = auth.uid())
WITH CHECK (instructor_id = auth.uid());

-- Instructors can DELETE their own courses
CREATE POLICY "Instructors can delete own courses"
ON public.courses
FOR DELETE
TO authenticated
USING (instructor_id = auth.uid());

-- Super admins can do everything on courses (explicit)
CREATE POLICY "Super admins can manage all courses"
ON public.courses
FOR ALL
TO authenticated
USING (is_super_admin(auth.uid()))
WITH CHECK (is_super_admin(auth.uid()));

-- Instructors can view their own unpublished courses
CREATE POLICY "Instructors can view own courses"
ON public.courses
FOR SELECT
TO authenticated
USING (instructor_id = auth.uid());

-- =============================================
-- 2. INSTRUCTOR COURSE CONTENT MANAGEMENT
-- =============================================

-- Instructors can INSERT content for their own courses
CREATE POLICY "Instructors can add content to own courses"
ON public.course_content
FOR INSERT
TO authenticated
WITH CHECK (is_course_instructor(auth.uid(), course_id));

-- Instructors can UPDATE content for their own courses
CREATE POLICY "Instructors can update own course content"
ON public.course_content
FOR UPDATE
TO authenticated
USING (is_course_instructor(auth.uid(), course_id))
WITH CHECK (is_course_instructor(auth.uid(), course_id));

-- Instructors can DELETE content for their own courses
CREATE POLICY "Instructors can delete own course content"
ON public.course_content
FOR DELETE
TO authenticated
USING (is_course_instructor(auth.uid(), course_id));

-- Super admins can manage all content
CREATE POLICY "Super admins can manage all content"
ON public.course_content
FOR ALL
TO authenticated
USING (is_super_admin(auth.uid()))
WITH CHECK (is_super_admin(auth.uid()));

-- =============================================
-- 3. FIX QUIZ OPTIONS - Students need to see option text
-- =============================================

-- Drop and recreate the safe view for students
DROP VIEW IF EXISTS public.quiz_options_safe;
CREATE VIEW public.quiz_options_safe
WITH (security_invoker = true)
AS
SELECT id, question_id, option_text, order_index
FROM public.quiz_options;

-- Grant SELECT on the safe view to authenticated users
GRANT SELECT ON public.quiz_options_safe TO authenticated;
GRANT SELECT ON public.quiz_options_safe TO anon;

-- =============================================
-- 4. EXPLICIT DENY INSERT ON user_roles for non-admins
-- =============================================

-- Add a restrictive policy that blocks non-admin inserts explicitly
CREATE POLICY "Block non-admin role inserts"
ON public.user_roles
AS RESTRICTIVE
FOR INSERT
TO authenticated
WITH CHECK (is_admin(auth.uid()));

-- =============================================
-- 5. STORAGE POLICIES FOR course-materials BUCKET
-- =============================================

-- Instructors can upload files to their course folder
CREATE POLICY "Instructors can upload course materials"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'course-materials'
  AND (
    is_course_instructor(auth.uid(), (storage.foldername(name))[1]::uuid)
    OR is_super_admin(auth.uid())
    OR is_admin(auth.uid())
  )
);

-- Instructors can update their own course files
CREATE POLICY "Instructors can update course materials"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'course-materials'
  AND (
    is_course_instructor(auth.uid(), (storage.foldername(name))[1]::uuid)
    OR is_super_admin(auth.uid())
  )
);

-- Instructors can delete their own course files
CREATE POLICY "Instructors can delete course materials"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'course-materials'
  AND (
    is_course_instructor(auth.uid(), (storage.foldername(name))[1]::uuid)
    OR is_super_admin(auth.uid())
  )
);

-- Enrolled students + instructors can view course materials
CREATE POLICY "Authorized users can view course materials"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'course-materials'
  AND (
    is_enrolled(auth.uid(), (storage.foldername(name))[1]::uuid)
    OR is_course_instructor(auth.uid(), (storage.foldername(name))[1]::uuid)
    OR is_admin(auth.uid())
    OR is_super_admin(auth.uid())
  )
);
