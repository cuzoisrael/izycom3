-- First create is_admin function
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'admin'
  )
$$;

-- Add instructor_id to courses table
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS instructor_id UUID REFERENCES auth.users(id);

-- Create discussions table for course forums
CREATE TABLE public.discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create discussion replies table
CREATE TABLE public.discussion_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID REFERENCES public.discussions(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  is_solution BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create quizzes table
CREATE TABLE public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  passing_score INTEGER DEFAULT 70,
  time_limit_minutes INTEGER,
  is_published BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create quiz questions table
CREATE TABLE public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  explanation TEXT,
  points INTEGER DEFAULT 1,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create quiz options table
CREATE TABLE public.quiz_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID REFERENCES public.quiz_questions(id) ON DELETE CASCADE NOT NULL,
  option_text TEXT NOT NULL,
  is_correct BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0
);

-- Create quiz attempts table
CREATE TABLE public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  score INTEGER,
  total_points INTEGER,
  passed BOOLEAN,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Create quiz answers table
CREATE TABLE public.quiz_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID REFERENCES public.quiz_attempts(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES public.quiz_questions(id) ON DELETE CASCADE NOT NULL,
  selected_option_id UUID REFERENCES public.quiz_options(id) ON DELETE CASCADE,
  is_correct BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_answers ENABLE ROW LEVEL SECURITY;

-- Function to check if user is course instructor
CREATE OR REPLACE FUNCTION public.is_course_instructor(_user_id UUID, _course_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.courses
    WHERE id = _course_id AND instructor_id = _user_id
  )
$$;

-- Function to check if user is enrolled in course
CREATE OR REPLACE FUNCTION public.is_enrolled(_user_id UUID, _course_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.enrollments
    WHERE user_id = _user_id AND course_id = _course_id
  )
$$;

-- RLS Policies for discussions
CREATE POLICY "Enrolled users can view discussions" ON public.discussions
  FOR SELECT USING (
    public.is_enrolled(auth.uid(), course_id) OR
    public.is_course_instructor(auth.uid(), course_id) OR
    public.is_admin(auth.uid())
  );

CREATE POLICY "Enrolled users can create discussions" ON public.discussions
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    (public.is_enrolled(auth.uid(), course_id) OR public.is_course_instructor(auth.uid(), course_id))
  );

CREATE POLICY "Users can update own discussions" ON public.discussions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own discussions" ON public.discussions
  FOR DELETE USING (
    auth.uid() = user_id OR
    public.is_course_instructor(auth.uid(), course_id) OR
    public.is_admin(auth.uid())
  );

-- RLS Policies for discussion replies
CREATE POLICY "Enrolled users can view replies" ON public.discussion_replies
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.discussions d
      WHERE d.id = discussion_id AND (
        public.is_enrolled(auth.uid(), d.course_id) OR
        public.is_course_instructor(auth.uid(), d.course_id) OR
        public.is_admin(auth.uid())
      )
    )
  );

CREATE POLICY "Enrolled users can create replies" ON public.discussion_replies
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.discussions d
      WHERE d.id = discussion_id AND (
        public.is_enrolled(auth.uid(), d.course_id) OR
        public.is_course_instructor(auth.uid(), d.course_id)
      )
    )
  );

CREATE POLICY "Users can update own replies" ON public.discussion_replies
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own replies" ON public.discussion_replies
  FOR DELETE USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- RLS Policies for quizzes
CREATE POLICY "Anyone can view published quizzes" ON public.quizzes
  FOR SELECT USING (
    is_published = true OR
    public.is_course_instructor(auth.uid(), course_id) OR
    public.is_admin(auth.uid())
  );

CREATE POLICY "Instructors can manage quizzes" ON public.quizzes
  FOR ALL USING (
    public.is_course_instructor(auth.uid(), course_id) OR
    public.is_admin(auth.uid())
  );

-- RLS Policies for quiz questions
CREATE POLICY "Anyone can view questions of published quizzes" ON public.quiz_questions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.quizzes q
      WHERE q.id = quiz_id AND (
        q.is_published = true OR
        public.is_course_instructor(auth.uid(), q.course_id) OR
        public.is_admin(auth.uid())
      )
    )
  );

CREATE POLICY "Instructors can manage questions" ON public.quiz_questions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.quizzes q
      WHERE q.id = quiz_id AND (
        public.is_course_instructor(auth.uid(), q.course_id) OR
        public.is_admin(auth.uid())
      )
    )
  );

-- RLS Policies for quiz options
CREATE POLICY "Anyone can view options" ON public.quiz_options
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.quiz_questions qq
      JOIN public.quizzes q ON q.id = qq.quiz_id
      WHERE qq.id = question_id AND (
        q.is_published = true OR
        public.is_course_instructor(auth.uid(), q.course_id) OR
        public.is_admin(auth.uid())
      )
    )
  );

CREATE POLICY "Instructors can manage options" ON public.quiz_options
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.quiz_questions qq
      JOIN public.quizzes q ON q.id = qq.quiz_id
      WHERE qq.id = question_id AND (
        public.is_course_instructor(auth.uid(), q.course_id) OR
        public.is_admin(auth.uid())
      )
    )
  );

-- RLS Policies for quiz attempts
CREATE POLICY "Users can view own attempts" ON public.quiz_attempts
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "Instructors can view course attempts" ON public.quiz_attempts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.quizzes q
      WHERE q.id = quiz_id AND public.is_course_instructor(auth.uid(), q.course_id)
    )
  );

CREATE POLICY "Users can create own attempts" ON public.quiz_attempts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own attempts" ON public.quiz_attempts
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for quiz answers
CREATE POLICY "Users can view own answers" ON public.quiz_answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.quiz_attempts a
      WHERE a.id = attempt_id AND a.user_id = auth.uid()
    ) OR public.is_admin(auth.uid())
  );

CREATE POLICY "Instructors can view course answers" ON public.quiz_answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.quiz_attempts a
      JOIN public.quizzes q ON q.id = a.quiz_id
      WHERE a.id = attempt_id AND public.is_course_instructor(auth.uid(), q.course_id)
    )
  );

CREATE POLICY "Users can create own answers" ON public.quiz_answers
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.quiz_attempts a
      WHERE a.id = attempt_id AND a.user_id = auth.uid()
    )
  );