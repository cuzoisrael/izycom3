
CREATE TABLE public.course_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size BIGINT,
  file_type TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.course_documents ENABLE ROW LEVEL SECURITY;

-- Anyone enrolled or instructor/admin can view documents
CREATE POLICY "Enrolled users can view documents"
  ON public.course_documents FOR SELECT
  USING (
    is_enrolled(auth.uid(), course_id) 
    OR is_course_instructor(auth.uid(), course_id) 
    OR is_admin(auth.uid())
  );

-- Instructors and admins can insert documents
CREATE POLICY "Instructors can upload documents"
  ON public.course_documents FOR INSERT
  WITH CHECK (
    auth.uid() = uploaded_by 
    AND (is_course_instructor(auth.uid(), course_id) OR is_admin(auth.uid()))
  );

-- Instructors and admins can delete documents
CREATE POLICY "Instructors can delete documents"
  ON public.course_documents FOR DELETE
  USING (
    is_course_instructor(auth.uid(), course_id) OR is_admin(auth.uid())
  );
