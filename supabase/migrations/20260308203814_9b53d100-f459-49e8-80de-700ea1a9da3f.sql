
-- Function to check and award badges for a user
CREATE OR REPLACE FUNCTION public.check_and_award_badges(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_badge RECORD;
  v_count INTEGER;
  v_qualifies BOOLEAN;
BEGIN
  FOR v_badge IN SELECT * FROM badges LOOP
    -- Skip if already earned
    IF EXISTS (SELECT 1 FROM user_badges WHERE user_id = p_user_id AND badge_id = v_badge.id) THEN
      CONTINUE;
    END IF;

    v_qualifies := FALSE;

    CASE v_badge.criteria_type
      WHEN 'enrollments_count' THEN
        SELECT COUNT(*) INTO v_count FROM enrollments WHERE user_id = p_user_id;
        v_qualifies := v_count >= v_badge.criteria_value;

      WHEN 'completions_count' THEN
        SELECT COUNT(*) INTO v_count FROM enrollments WHERE user_id = p_user_id AND completed_at IS NOT NULL;
        v_qualifies := v_count >= v_badge.criteria_value;

      WHEN 'quizzes_passed' THEN
        SELECT COUNT(*) INTO v_count FROM quiz_attempts WHERE user_id = p_user_id AND passed = TRUE;
        v_qualifies := v_count >= v_badge.criteria_value;

      WHEN 'perfect_quiz' THEN
        SELECT COUNT(*) INTO v_count FROM quiz_attempts WHERE user_id = p_user_id AND passed = TRUE AND score = total_points;
        v_qualifies := v_count >= v_badge.criteria_value;

      WHEN 'discussions_count' THEN
        SELECT COUNT(*) INTO v_count FROM discussions WHERE user_id = p_user_id;
        v_qualifies := v_count >= v_badge.criteria_value;

      WHEN 'replies_count' THEN
        SELECT COUNT(*) INTO v_count FROM discussion_replies WHERE user_id = p_user_id;
        v_qualifies := v_count >= v_badge.criteria_value;

      ELSE
        v_qualifies := FALSE;
    END CASE;

    IF v_qualifies THEN
      INSERT INTO user_badges (user_id, badge_id) VALUES (p_user_id, v_badge.id) ON CONFLICT DO NOTHING;
      INSERT INTO user_points (user_id, points, reason, source_type, source_id)
        VALUES (p_user_id, v_badge.points_reward, 'Earned badge: ' || v_badge.name, 'badge', v_badge.id);
    END IF;
  END LOOP;
END;
$$;

-- Trigger after enrollment insert
CREATE OR REPLACE FUNCTION public.trigger_badge_check_enrollment()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  PERFORM check_and_award_badges(NEW.user_id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_badge_check_enrollment
  AFTER INSERT OR UPDATE ON public.enrollments
  FOR EACH ROW EXECUTE FUNCTION trigger_badge_check_enrollment();

-- Trigger after quiz attempt completion
CREATE OR REPLACE FUNCTION public.trigger_badge_check_quiz()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NEW.completed_at IS NOT NULL THEN
    PERFORM check_and_award_badges(NEW.user_id);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_badge_check_quiz
  AFTER INSERT OR UPDATE ON public.quiz_attempts
  FOR EACH ROW EXECUTE FUNCTION trigger_badge_check_quiz();

-- Trigger after discussion/reply creation
CREATE OR REPLACE FUNCTION public.trigger_badge_check_discussion()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  PERFORM check_and_award_badges(NEW.user_id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_badge_check_discussion
  AFTER INSERT ON public.discussions
  FOR EACH ROW EXECUTE FUNCTION trigger_badge_check_discussion();

CREATE TRIGGER trg_badge_check_reply
  AFTER INSERT ON public.discussion_replies
  FOR EACH ROW EXECUTE FUNCTION trigger_badge_check_discussion();
