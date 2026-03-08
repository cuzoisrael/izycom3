CREATE OR REPLACE FUNCTION public.generate_certificate_number()
RETURNS text
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  cert_num text;
BEGIN
  cert_num := 'IZY-' || to_char(now(), 'YYYY') || '-' || upper(substr(gen_random_uuid()::text, 1, 8));
  RETURN cert_num;
END;
$$;