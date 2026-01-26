-- Create lesson_completions table to track individual lesson progress
CREATE TABLE public.lesson_completions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    content_id UUID NOT NULL REFERENCES public.course_content(id) ON DELETE CASCADE,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, content_id)
);

-- Enable RLS
ALTER TABLE public.lesson_completions ENABLE ROW LEVEL SECURITY;

-- Users can view their own completions
CREATE POLICY "Users can view own completions"
ON public.lesson_completions
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own completions
CREATE POLICY "Users can insert own completions"
ON public.lesson_completions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own completions (to re-do lessons)
CREATE POLICY "Users can delete own completions"
ON public.lesson_completions
FOR DELETE
USING (auth.uid() = user_id);

-- Admins can manage all completions
CREATE POLICY "Admins can manage all completions"
ON public.lesson_completions
FOR ALL
USING (public.is_admin());

-- Create function to calculate and update course progress
CREATE OR REPLACE FUNCTION public.update_enrollment_progress()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_course_id UUID;
    v_total_lessons INTEGER;
    v_completed_lessons INTEGER;
    v_progress INTEGER;
BEGIN
    -- Get the course_id for this content
    SELECT course_id INTO v_course_id
    FROM course_content
    WHERE id = COALESCE(NEW.content_id, OLD.content_id);

    -- Count total lessons in the course
    SELECT COUNT(*) INTO v_total_lessons
    FROM course_content
    WHERE course_id = v_course_id;

    -- Count completed lessons for this user
    SELECT COUNT(*) INTO v_completed_lessons
    FROM lesson_completions lc
    JOIN course_content cc ON lc.content_id = cc.id
    WHERE cc.course_id = v_course_id
    AND lc.user_id = COALESCE(NEW.user_id, OLD.user_id);

    -- Calculate progress percentage
    IF v_total_lessons > 0 THEN
        v_progress := ROUND((v_completed_lessons::NUMERIC / v_total_lessons::NUMERIC) * 100);
    ELSE
        v_progress := 0;
    END IF;

    -- Update the enrollment progress
    UPDATE enrollments
    SET progress = v_progress,
        completed_at = CASE 
            WHEN v_progress = 100 THEN COALESCE(completed_at, now())
            ELSE NULL
        END
    WHERE course_id = v_course_id
    AND user_id = COALESCE(NEW.user_id, OLD.user_id);

    RETURN COALESCE(NEW, OLD);
END;
$$;

-- Create trigger to auto-update progress on lesson completion
CREATE TRIGGER update_progress_on_completion
AFTER INSERT OR DELETE ON public.lesson_completions
FOR EACH ROW
EXECUTE FUNCTION public.update_enrollment_progress();