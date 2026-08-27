-- ====================================================================
-- FERMAH EVENTS - SUPABASE SQL SCHEMA (PASTE THIS INTO SUPABASE SQL EDITOR)
-- ====================================================================

-- 1. Create the 'events' table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  event_time TIMESTAMPTZ NOT NULL,
  type TEXT DEFAULT 'global',
  status TEXT DEFAULT 'upcoming',
  host_name TEXT,
  banner_image TEXT,
  host_image TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create the 'host_requests' table
CREATE TABLE IF NOT EXISTS public.host_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  host_name TEXT NOT NULL,
  discord_name TEXT NOT NULL,
  event_time TIMESTAMPTZ,
  banner_image TEXT,
  host_image TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Enable Row Level Security (RLS) and allow public read/write access
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_requests ENABLE ROW LEVEL SECURITY;

-- Allow public access for web portal operations
DROP POLICY IF EXISTS "Public can view and manage events" ON public.events;
CREATE POLICY "Public can view and manage events" ON public.events
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public can view and manage host_requests" ON public.host_requests;
CREATE POLICY "Public can view and manage host_requests" ON public.host_requests
  FOR ALL USING (true) WITH CHECK (true);
