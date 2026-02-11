
-- Badges table
CREATE TABLE public.badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL DEFAULT 'award',
  category TEXT NOT NULL DEFAULT 'achievement',
  criteria_type TEXT NOT NULL,
  criteria_value INTEGER NOT NULL DEFAULT 1,
  points_reward INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view badges" ON public.badges FOR SELECT USING (true);
CREATE POLICY "Admins can manage badges" ON public.badges FOR ALL USING (is_admin());

-- User badges (earned)
CREATE TABLE public.user_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  badge_id UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view earned badges" ON public.user_badges FOR SELECT USING (true);
CREATE POLICY "System can insert badges" ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage user badges" ON public.user_badges FOR ALL USING (is_admin());

-- User points
CREATE TABLE public.user_points (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL,
  source_type TEXT,
  source_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.user_points ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own points" ON public.user_points FOR SELECT USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "System can insert points" ON public.user_points FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage points" ON public.user_points FOR ALL USING (is_admin());

-- Leaderboard view (materialized as a simple query)
CREATE OR REPLACE FUNCTION public.get_leaderboard(limit_count INTEGER DEFAULT 10)
RETURNS TABLE(user_id UUID, full_name TEXT, avatar_url TEXT, total_points BIGINT, badge_count BIGINT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT 
    up.user_id,
    p.full_name,
    p.avatar_url,
    COALESCE(SUM(up.points), 0) as total_points,
    (SELECT COUNT(*) FROM user_badges ub WHERE ub.user_id = up.user_id) as badge_count
  FROM user_points up
  LEFT JOIN profiles p ON p.user_id = up.user_id
  GROUP BY up.user_id, p.full_name, p.avatar_url
  ORDER BY total_points DESC
  LIMIT limit_count
$$;

-- Seed default badges
INSERT INTO public.badges (name, description, icon, category, criteria_type, criteria_value, points_reward) VALUES
  ('First Steps', 'Enroll in your first course', 'rocket', 'enrollment', 'enrollments_count', 1, 10),
  ('Eager Learner', 'Enroll in 5 courses', 'book-open', 'enrollment', 'enrollments_count', 5, 50),
  ('Course Completer', 'Complete your first course', 'check-circle', 'completion', 'completions_count', 1, 25),
  ('Quiz Master', 'Pass 5 quizzes', 'brain', 'quiz', 'quizzes_passed', 5, 50),
  ('Conversationalist', 'Start 3 discussions', 'message-circle', 'social', 'discussions_count', 3, 30),
  ('Helping Hand', 'Reply to 10 discussions', 'heart', 'social', 'replies_count', 10, 40),
  ('Dedicated Student', 'Complete 5 courses', 'trophy', 'completion', 'completions_count', 5, 100),
  ('Perfect Score', 'Score 100% on a quiz', 'star', 'quiz', 'perfect_quiz', 1, 75);
