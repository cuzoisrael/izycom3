-- Fix user_badges: restrict SELECT to own records + admins
DROP POLICY IF EXISTS "Authenticated users can view earned badges" ON public.user_badges;
CREATE POLICY "Users can view own badges"
  ON public.user_badges FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all badges"
  ON public.user_badges FOR SELECT TO authenticated
  USING (public.is_admin_or_above(auth.uid()));