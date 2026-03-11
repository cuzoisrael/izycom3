
-- Compliance task completions for organization-wide tracking
CREATE TABLE public.compliance_task_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_key text NOT NULL, -- matches static task identifier
  user_id uuid NOT NULL,
  completed_by_name text,
  completed_at timestamptz DEFAULT now(),
  year integer NOT NULL DEFAULT EXTRACT(YEAR FROM now())::integer,
  month integer, -- for monthly/specific month tasks
  quarter integer, -- for quarterly tasks
  notes text,
  evidence_url text,
  country_code text NOT NULL DEFAULT 'GLOBAL',
  created_at timestamptz DEFAULT now(),
  UNIQUE(task_key, year, month, quarter, country_code)
);

ALTER TABLE public.compliance_task_completions ENABLE ROW LEVEL SECURITY;

-- Any authenticated user can view completions (org-wide)
CREATE POLICY "Authenticated users can view completions"
  ON public.compliance_task_completions FOR SELECT TO authenticated
  USING (true);

-- Authenticated users can mark tasks complete
CREATE POLICY "Authenticated users can insert completions"
  ON public.compliance_task_completions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update own completions
CREATE POLICY "Users can update own completions"
  ON public.compliance_task_completions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- Users can delete own completions (uncheck)
CREATE POLICY "Users can delete own completions"
  ON public.compliance_task_completions FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin_or_above(auth.uid()));

-- User country preferences
CREATE TABLE public.user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  country_code text NOT NULL DEFAULT 'US',
  timezone text DEFAULT 'UTC',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preferences"
  ON public.user_preferences FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON public.user_preferences FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON public.user_preferences FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
