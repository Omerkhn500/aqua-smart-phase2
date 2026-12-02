/*
# AquaSmart Phase 2 schema

1. Plain-English summary
   This migration creates the database foundation for AquaSmart Phase 2, a
   multi-user fish-farm monitoring app. Every user creates an account, and all
   of their data (ponds, sensor readings, alerts, reminders, fish health logs,
   device control state) is private to them.

2. New Tables
   - `profiles` — one row per user, created automatically when they sign up.
     Stores full_name and farm_name.
   - `ponds` — fish ponds owned by a user. name, species, default sensor
     thresholds (temp_max, ph_min, ph_max, turbidity_max) that alerts are
     judged against.
   - `sensor_readings` — one row per telemetry sample per pond:
     temperature (celsius), ph, turbidity (NTU), oxygen_risk (0..1 vision score).
   - `alerts` — raised when a reading breaches a threshold or AI vision flags a
     problem. level: good | warn | danger. source: sensor | ai.
   - `reminders` — user-created farm tasks (feeding, water change, etc.) with a
     due date and done flag.
   - `fish_health_logs` — user notes about fish condition: healthy count,
     sick count, dead count, note, logged date.
   - `control_states` — one row per pond holding pump_on, aerator_on, auto_mode
     booleans.

3. Modified Tables
   - none (first migration for this project).

4. Security
   - RLS enabled on every table.
   - All tables are owner-scoped to `authenticated` users via auth.uid();
     nobody can read or write another user's rows.
   - `profiles.id` is the user id, defaulting to auth.uid(); a database
     trigger creates the profile row automatically on signup.
   - Explicit GRANTs to `authenticated` for the verbs the app uses, so the
     Data API can reach every table.

5. Notes
   - sensor_readings is written by the device integration later; users can
     insert manual readings too. Cascade deletes: deleting a pond removes its
     readings, alerts, reminders are user-level, health logs and control state.
*/

-- Profiles: extra info keyed by user id
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  farm_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Ponds
CREATE TABLE IF NOT EXISTS public.ponds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  species text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  temp_max numeric NOT NULL DEFAULT 30,
  ph_min numeric NOT NULL DEFAULT 6.5,
  ph_max numeric NOT NULL DEFAULT 8.5,
  turbidity_max numeric NOT NULL DEFAULT 30,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Telemetry
CREATE TABLE IF NOT EXISTS public.sensor_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pond_id uuid NOT NULL REFERENCES public.ponds(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  temperature numeric NOT NULL,
  ph numeric NOT NULL,
  turbidity numeric NOT NULL,
  oxygen_risk numeric NOT NULL DEFAULT 0,
  recorded_at timestamptz NOT NULL DEFAULT now()
);

-- Alerts
CREATE TABLE IF NOT EXISTS public.alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pond_id uuid NOT NULL REFERENCES public.ponds(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'sensor' CHECK (source IN ('sensor','ai')),
  level text NOT NULL DEFAULT 'warn' CHECK (level IN ('good','warn','danger')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Reminders
CREATE TABLE IF NOT EXISTS public.reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  pond_id uuid REFERENCES public.ponds(id) ON DELETE CASCADE,
  title text NOT NULL,
  due_at date,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Fish health logs
CREATE TABLE IF NOT EXISTS public.fish_health_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pond_id uuid NOT NULL REFERENCES public.ponds(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  healthy_count integer NOT NULL DEFAULT 0,
  sick_count integer NOT NULL DEFAULT 0,
  dead_count integer NOT NULL DEFAULT 0,
  note text NOT NULL DEFAULT '',
  logged_at timestamptz NOT NULL DEFAULT now()
);

-- Device control state
CREATE TABLE IF NOT EXISTS public.control_states (
  pond_id uuid PRIMARY KEY REFERENCES public.ponds(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  pump_on boolean NOT NULL DEFAULT false,
  aerator_on boolean NOT NULL DEFAULT false,
  auto_mode boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_ponds_user ON public.ponds(user_id);
CREATE INDEX IF NOT EXISTS idx_readings_pond_time ON public.sensor_readings(pond_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_user_time ON public.alerts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_health_pond_time ON public.fish_health_logs(pond_id, logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_reminders_user ON public.reminders(user_id, done);

-- RLS everywhere
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ponds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fish_health_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.control_states ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Ponds policies
DROP POLICY IF EXISTS "select_own_ponds" ON public.ponds;
CREATE POLICY "select_own_ponds" ON public.ponds
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_ponds" ON public.ponds;
CREATE POLICY "insert_own_ponds" ON public.ponds
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_ponds" ON public.ponds;
CREATE POLICY "update_own_ponds" ON public.ponds
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_ponds" ON public.ponds;
CREATE POLICY "delete_own_ponds" ON public.ponds
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Sensor readings policies
DROP POLICY IF EXISTS "select_own_readings" ON public.sensor_readings;
CREATE POLICY "select_own_readings" ON public.sensor_readings
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_readings" ON public.sensor_readings;
CREATE POLICY "insert_own_readings" ON public.sensor_readings
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_readings" ON public.sensor_readings;
CREATE POLICY "delete_own_readings" ON public.sensor_readings
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Alerts policies
DROP POLICY IF EXISTS "select_own_alerts" ON public.alerts;
CREATE POLICY "select_own_alerts" ON public.alerts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_alerts" ON public.alerts;
CREATE POLICY "insert_own_alerts" ON public.alerts
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_alerts" ON public.alerts;
CREATE POLICY "update_own_alerts" ON public.alerts
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_alerts" ON public.alerts;
CREATE POLICY "delete_own_alerts" ON public.alerts
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Reminders policies
DROP POLICY IF EXISTS "select_own_reminders" ON public.reminders;
CREATE POLICY "select_own_reminders" ON public.reminders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_reminders" ON public.reminders;
CREATE POLICY "insert_own_reminders" ON public.reminders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_reminders" ON public.reminders;
CREATE POLICY "update_own_reminders" ON public.reminders
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_reminders" ON public.reminders;
CREATE POLICY "delete_own_reminders" ON public.reminders
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Fish health logs policies
DROP POLICY IF EXISTS "select_own_health_logs" ON public.fish_health_logs;
CREATE POLICY "select_own_health_logs" ON public.fish_health_logs
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_health_logs" ON public.fish_health_logs
  ;
CREATE POLICY "insert_own_health_logs" ON public.fish_health_logs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_health_logs" ON public.fish_health_logs;
CREATE POLICY "delete_own_health_logs" ON public.fish_health_logs
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Control states policies
DROP POLICY IF EXISTS "select_own_control" ON public.control_states;
CREATE POLICY "select_own_control" ON public.control_states
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_control" ON public.control_states;
CREATE POLICY "insert_own_control" ON public.control_states
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_control" ON public.control_states;
CREATE POLICY "update_own_control" ON public.control_states
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO authenticated;

-- Grants: app requires sign-in, so authenticated only
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ponds TO authenticated;
GRANT SELECT, INSERT ON public.sensor_readings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alerts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reminders TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.fish_health_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.control_states TO authenticated;
