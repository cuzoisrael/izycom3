
-- 1. Fix user_roles: Drop conflicting policies and create clean ones
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;

-- Admin SELECT (already exists as "Users can view own role", keep it)
-- Admin management: scoped to authenticated with WITH CHECK
CREATE POLICY "Admins can manage roles"
ON public.user_roles FOR ALL
TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- 2. Fix audit_logs: Drop any INSERT policy, add explicit deny
-- With RLS enabled and no INSERT policy, direct inserts are blocked.
-- The log_audit SECURITY DEFINER function bypasses RLS. This is correct.
-- But let's ensure no stale INSERT policy exists:
DROP POLICY IF EXISTS "Users can insert audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON public.audit_logs;

-- 3. Fix analytics_events: Remove duplicate INSERT policy
DROP POLICY IF EXISTS "Users can insert own events" ON public.analytics_events;
-- Keep only one clean policy
CREATE POLICY "Authenticated users can insert own events"
ON public.analytics_events FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- 4. Fix profiles admin policy: scope to authenticated with WITH CHECK
DROP POLICY IF EXISTS "Admins can manage all profiles" ON public.profiles;
CREATE POLICY "Admins can manage all profiles"
ON public.profiles FOR ALL
TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));
