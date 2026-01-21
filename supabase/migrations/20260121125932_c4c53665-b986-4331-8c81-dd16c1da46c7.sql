-- Fix permissive RLS policy for analytics_events INSERT
-- Replace the always-true INSERT policy with a more specific one
DROP POLICY IF EXISTS "Anyone can insert analytics" ON public.analytics_events;

-- Allow authenticated users to insert analytics events (with or without user_id)
-- Allow anonymous tracking for public pages
CREATE POLICY "Authenticated users can insert analytics" ON public.analytics_events
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL 
        OR user_id IS NULL  -- Allow anonymous events
    );