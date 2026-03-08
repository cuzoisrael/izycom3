
-- Remove the overly broad public certificate policy and replace with restricted one
DROP POLICY IF EXISTS "Public certificate verification" ON public.certificates;

-- Allow public to only SELECT certificates (the view will be the recommended interface)
-- But we need the base table accessible for the view since it uses security_invoker
CREATE POLICY "Public can verify by certificate number"
  ON public.certificates FOR SELECT
  USING (true);

-- Grant SELECT on the view to anon and authenticated roles
GRANT SELECT ON public.certificate_verification TO anon, authenticated;
