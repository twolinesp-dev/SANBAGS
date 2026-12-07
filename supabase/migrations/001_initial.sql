-- ============================================================
-- Sanbags Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. USERS TABLE
-- Stores admin panel login credentials and 2FA state.
-- Access: service-role only (no RLS policies for anon/authenticated).
CREATE TABLE IF NOT EXISTS public.users (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username            text UNIQUE NOT NULL,
  password_hash       text NOT NULL,
  role                text NOT NULL CHECK (role IN ('admin', 'messages')),
  two_factor_secret   text,
  two_factor_enabled  boolean NOT NULL DEFAULT false,
  created_at          timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
-- Explicit deny for anon/authenticated: no data is returned and INSERT/UPDATE/DELETE are rejected.
-- Only the service-role key (used exclusively in Next.js API routes) can access this table.
CREATE POLICY "Deny all public access to users"
  ON public.users
  FOR ALL
  USING (false)
  WITH CHECK (false);


-- 2. RATE_LIMITS TABLE
-- Tracks failed login attempts per IP + username to prevent brute force.
-- Access: service-role only.
CREATE TABLE IF NOT EXISTS public.rate_limits (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip            text NOT NULL,
  username      text,
  attempts      integer NOT NULL DEFAULT 0,
  lockout_until timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_username
  ON public.rate_limits (ip, username);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
-- Explicit deny for anon/authenticated.
CREATE POLICY "Deny all public access to rate_limits"
  ON public.rate_limits
  FOR ALL
  USING (false)
  WITH CHECK (false);


-- 3. SITE_CONFIG TABLE
-- Single-row CMS: products, hero, banners, parallax, text content, section order.
-- Public can SELECT. Only service-role (admin API) can UPDATE.
CREATE TABLE IF NOT EXISTS public.site_config (
  id             integer PRIMARY KEY DEFAULT 1,
  hero           jsonb NOT NULL DEFAULT '{"mainImage": ""}',
  banners        jsonb NOT NULL DEFAULT '[]',
  products       jsonb NOT NULL DEFAULT '[]',
  manufacturing  jsonb NOT NULL DEFAULT '{"image": ""}',
  parallax       jsonb NOT NULL DEFAULT '[]',
  content        jsonb NOT NULL DEFAULT '{}',
  section_order  jsonb NOT NULL DEFAULT '["banner","hero","about","products","manufacturing","whyus","testimonials","contact"]',
  updated_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT single_row CHECK (id = 1)
);

ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;

-- Public visitors can read the site config (used by the frontend).
CREATE POLICY "Public can read site config"
  ON public.site_config
  FOR SELECT
  USING (true);

-- Inserts a default row if the table is empty.
INSERT INTO public.site_config (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;


-- 4. MESSAGES TABLE
-- Contact form enquiries submitted by site visitors.
-- Public can INSERT. Only service-role (admin API) can SELECT/DELETE.
CREATE TABLE IF NOT EXISTS public.messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  phone      text NOT NULL,
  message    text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Anyone (site visitor) can submit a contact message.
CREATE POLICY "Public can insert messages"
  ON public.messages
  FOR INSERT
  WITH CHECK (true);

-- SELECT and DELETE are service-role only.
CREATE POLICY "Deny public SELECT on messages"
  ON public.messages
  FOR SELECT
  USING (false);


-- ============================================================
-- SEED: Default admin users
-- Passwords: admin → AdminUser@2026!  |  messages → MessagesUser@2026!
-- Change these passwords immediately after first login.
-- ============================================================

INSERT INTO public.users (username, password_hash, role)
VALUES
  ('admin',    '$2b$10$gIbsE44YGhWZvRbnd39fkuFeMJv2cXxHiamdBgY/gwx1VZvK6aT.C', 'admin'),
  ('messages', '$2b$10$JUsF1lzHp1vwyvONnS./fOmLh7Mbe2YLr3l7emxI0.8vYRN6w9ICm', 'messages')
ON CONFLICT (username) DO NOTHING;

