-- Namma Davangere events database and storage setup.
-- Run in Supabase Dashboard -> SQL Editor. See README.md to authorize the
-- existing administrator account after running this script.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read their own authorization" ON public.admin_users;
CREATE POLICY "Admins can read their own authorization"
ON public.admin_users
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON public.admin_users FROM anon, authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

CREATE OR REPLACE FUNCTION public.is_event_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.is_event_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_event_admin() TO authenticated;

CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(btrim(title)) >= 3),
  category text NOT NULL CHECK (category IN ('Events', 'Festivals', 'Movies', 'Sports')),
  description text NOT NULL CHECK (char_length(btrim(description)) >= 10),
  image_url text,
  image_path text,
  event_date date NOT NULL,
  event_time text NOT NULL CHECK (char_length(btrim(event_time)) > 0),
  venue text NOT NULL CHECK (char_length(btrim(venue)) >= 2),
  area text NOT NULL DEFAULT 'Davangere City' CHECK (char_length(btrim(area)) > 0),
  contact_number text NOT NULL CHECK (char_length(btrim(contact_number)) >= 8),
  entry_fee numeric(10, 2) NOT NULL DEFAULT 0 CHECK (entry_fee >= 0),
  extra_info text,
  is_published boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_published_date
  ON public.events (event_date ASC)
  WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_events_category ON public.events (category);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON public.events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_featured
  ON public.events (is_featured)
  WHERE is_published = true AND is_featured = true;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_events_updated ON public.events;
CREATE TRIGGER on_events_updated
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published events" ON public.events;
DROP POLICY IF EXISTS "Admin can read all events" ON public.events;
DROP POLICY IF EXISTS "Admin can insert events" ON public.events;
DROP POLICY IF EXISTS "Admin can update events" ON public.events;
DROP POLICY IF EXISTS "Admin can delete events" ON public.events;

CREATE POLICY "Public can read published events"
ON public.events
FOR SELECT
TO anon, authenticated
USING (is_published = true);

CREATE POLICY "Admin can read all events"
ON public.events
FOR SELECT
TO authenticated
USING ((SELECT public.is_event_admin()));

CREATE POLICY "Admin can insert events"
ON public.events
FOR INSERT
TO authenticated
WITH CHECK ((SELECT public.is_event_admin()));

CREATE POLICY "Admin can update events"
ON public.events
FOR UPDATE
TO authenticated
USING ((SELECT public.is_event_admin()))
WITH CHECK ((SELECT public.is_event_admin()));

CREATE POLICY "Admin can delete events"
ON public.events
FOR DELETE
TO authenticated
USING ((SELECT public.is_event_admin()));

GRANT SELECT ON public.events TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.events TO authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'event-images',
  'event-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view event images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admin can upload event images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admin can update event images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admin can delete event images" ON storage.objects;

CREATE POLICY "Public can view event images"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'event-images');

CREATE POLICY "Authorized admins can upload event images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'event-images'
  AND (SELECT public.is_event_admin())
);

CREATE POLICY "Authorized admins can update event images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'event-images'
  AND (SELECT public.is_event_admin())
)
WITH CHECK (
  bucket_id = 'event-images'
  AND (SELECT public.is_event_admin())
);

CREATE POLICY "Authorized admins can delete event images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'event-images'
  AND (SELECT public.is_event_admin())
);
