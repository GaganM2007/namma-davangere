-- =============================================================================
-- Local Event & Festival Information Portal (Davangere District, Karnataka)
-- Supabase Database Schema, Storage Bucket & Row Level Security (RLS)
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. Enable UUID extension (usually enabled by default in Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Create the events table
CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(trim(title)) >= 3),
  category text NOT NULL CHECK (category IN ('Events', 'Festivals', 'Movies', 'Sports')),
  description text NOT NULL CHECK (char_length(trim(description)) >= 10),
  image_url text,
  image_path text,
  event_date date NOT NULL,
  event_time text NOT NULL,
  venue text NOT NULL CHECK (char_length(trim(venue)) >= 2),
  area text NOT NULL DEFAULT 'Davangere City',
  contact_number text NOT NULL CHECK (char_length(trim(contact_number)) >= 8),
  entry_fee numeric(10, 2) NOT NULL DEFAULT 0 CHECK (entry_fee >= 0),
  extra_info text,
  is_published boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Helpful indexes for fast filtering and sorting
CREATE INDEX IF NOT EXISTS idx_events_category ON public.events (category);
CREATE INDEX IF NOT EXISTS idx_events_date ON public.events (event_date ASC);
CREATE INDEX IF NOT EXISTS idx_events_published ON public.events (is_published);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON public.events (created_at DESC);

-- 4. Automatically update updated_at timestamp on row edits
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_events_updated ON public.events;
CREATE TRIGGER on_events_updated
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 5. Enable Row Level Security (RLS) on events table
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Drop old policies if re-running the script
DROP POLICY IF EXISTS "Public can read published events" ON public.events;
DROP POLICY IF EXISTS "Admin can read all events" ON public.events;
DROP POLICY IF EXISTS "Admin can insert events" ON public.events;
DROP POLICY IF EXISTS "Admin can update events" ON public.events;
DROP POLICY IF EXISTS "Admin can delete events" ON public.events;

-- Public visitors (anon) can ONLY read published records
CREATE POLICY "Public can read published events"
ON public.events
FOR SELECT
TO anon
USING (is_published = true);

-- Authenticated admin can read all records (published + drafts)
CREATE POLICY "Admin can read all events"
ON public.events
FOR SELECT
TO authenticated
USING (true);

-- Only authenticated admin can insert records
CREATE POLICY "Admin can insert events"
ON public.events
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Only authenticated admin can update records
CREATE POLICY "Admin can update events"
ON public.events
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Only authenticated admin can delete records
CREATE POLICY "Admin can delete events"
ON public.events
FOR DELETE
TO authenticated
USING (true);

-- 6. Create public Storage Bucket for uploaded event photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-images', 'event-images', true)
ON CONFLICT (id) DO NOTHING;

-- Drop old storage policies if re-running the script
DROP POLICY IF EXISTS "Public can view event images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admin can upload event images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admin can update event images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated admin can delete event images" ON storage.objects;

-- Anyone can view uploaded event photos
CREATE POLICY "Public can view event images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'event-images');

-- Only authenticated admin can upload photos
CREATE POLICY "Authenticated admin can upload event images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'event-images');

-- Only authenticated admin can update photos
CREATE POLICY "Authenticated admin can update event images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'event-images')
WITH CHECK (bucket_id = 'event-images');

-- Only authenticated admin can delete photos
CREATE POLICY "Authenticated admin can delete event images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'event-images');
