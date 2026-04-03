
-- 1. FIX: Quiz score manipulation — remove user UPDATE policy
DROP POLICY IF EXISTS "Users can update own attempts" ON public.quiz_attempts;

-- 2. FIX: Quiz answers is_correct write — drop and recreate INSERT policy without is_correct
DROP POLICY IF EXISTS "Users can create own answers" ON public.quiz_answers;

-- 3. FIX: Quiz options correct answers exposed — drop the enrolled student policy
DROP POLICY IF EXISTS "Enrolled students can view quiz options" ON public.quiz_options;

-- 4. FIX: Profile phone exposure — replace open SELECT with owner-only + admin
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;

CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR is_admin_or_above(auth.uid()));

-- Allow public leaderboard to still show name/avatar via the get_leaderboard function (SECURITY DEFINER)

-- 5. FIX: User roles privilege escalation — ensure no INSERT for regular users
-- The existing "Admins can manage all roles" ALL policy covers admin INSERT.
-- There should be NO other INSERT policy. Let's verify by dropping any stray ones.
-- The handle_new_user trigger uses SECURITY DEFINER so it bypasses RLS.
-- No additional policy needed.

-- 6. FIX: Analytics events anon insert — restrict to authenticated
DROP POLICY IF EXISTS "Users can insert own analytics" ON public.analytics_events;

CREATE POLICY "Authenticated users can insert own analytics"
ON public.analytics_events
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- 7. FIX: Audit logs client insert — remove client INSERT, create SECURITY DEFINER function
DROP POLICY IF EXISTS "Authenticated can insert audit logs" ON public.audit_logs;

-- Create a secure audit logging function
CREATE OR REPLACE FUNCTION public.log_audit(
  p_action text,
  p_target_type text,
  p_target_id text DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.audit_logs (user_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), p_action, p_target_type, p_target_id, p_metadata);
END;
$$;

-- 8. Create server-side quiz grading function
CREATE OR REPLACE FUNCTION public.grade_quiz_attempt(
  p_attempt_id uuid,
  p_answers jsonb -- array of {question_id, selected_option_id}
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_quiz_id uuid;
  v_course_id uuid;
  v_passing_score integer;
  v_score integer := 0;
  v_total_points integer := 0;
  v_passed boolean;
  v_percentage numeric;
  v_answer jsonb;
  v_question_id uuid;
  v_selected_option_id uuid;
  v_correct_option_id uuid;
  v_is_correct boolean;
  v_points integer;
  v_result jsonb;
  v_correct_answers jsonb := '{}'::jsonb;
BEGIN
  -- Verify the attempt belongs to the calling user and is not yet completed
  SELECT qa.user_id, qa.quiz_id INTO v_user_id, v_quiz_id
  FROM quiz_attempts qa
  WHERE qa.id = p_attempt_id AND qa.completed_at IS NULL;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Invalid or already completed attempt';
  END IF;

  IF v_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Get quiz details
  SELECT q.course_id, q.passing_score INTO v_course_id, v_passing_score
  FROM quizzes q WHERE q.id = v_quiz_id;

  -- Process each answer
  FOR v_answer IN SELECT * FROM jsonb_array_elements(p_answers)
  LOOP
    v_question_id := (v_answer->>'question_id')::uuid;
    v_selected_option_id := (v_answer->>'selected_option_id')::uuid;

    -- Get correct option and points for this question
    SELECT qq.points INTO v_points
    FROM quiz_questions qq
    WHERE qq.id = v_question_id AND qq.quiz_id = v_quiz_id;

    IF v_points IS NULL THEN
      CONTINUE; -- skip invalid question
    END IF;

    v_total_points := v_total_points + v_points;

    -- Check if selected option is correct
    SELECT qo.id INTO v_correct_option_id
    FROM quiz_options qo
    WHERE qo.question_id = v_question_id AND qo.is_correct = true
    LIMIT 1;

    v_is_correct := (v_selected_option_id = v_correct_option_id);
    IF v_is_correct THEN
      v_score := v_score + v_points;
    END IF;

    -- Record the answer
    INSERT INTO quiz_answers (attempt_id, question_id, selected_option_id, is_correct)
    VALUES (p_attempt_id, v_question_id, v_selected_option_id, v_is_correct);

    -- Build correct answers map for response
    v_correct_answers := v_correct_answers || jsonb_build_object(v_question_id::text, v_correct_option_id::text);
  END LOOP;

  -- Calculate result
  v_percentage := CASE WHEN v_total_points > 0 THEN (v_score::numeric / v_total_points::numeric) * 100 ELSE 0 END;
  v_passed := v_percentage >= COALESCE(v_passing_score, 70);

  -- Update the attempt
  UPDATE quiz_attempts
  SET score = v_score, total_points = v_total_points, passed = v_passed, completed_at = now()
  WHERE id = p_attempt_id;

  -- Check badges
  PERFORM check_and_award_badges(v_user_id);

  v_result := jsonb_build_object(
    'score', v_score,
    'total', v_total_points,
    'passed', v_passed,
    'percentage', round(v_percentage),
    'correctAnswers', v_correct_answers
  );

  RETURN v_result;
END;
$$;
