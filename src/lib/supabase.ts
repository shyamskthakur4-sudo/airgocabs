import { createClient, SupabaseClient } from '@supabase/supabase-js';

const ENV_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const ENV_SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const RUNTIME_CONFIG_KEY = 'airgocabs_supabase_runtime_v1';

export interface SupabaseRuntimeConfig {
  url: string;
  anonKey: string;
}

export function getRuntimeSupabaseConfig(): SupabaseRuntimeConfig | null {
  try {
    const raw = localStorage.getItem(RUNTIME_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SupabaseRuntimeConfig;
    if (parsed.url && parsed.anonKey) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function getActiveSupabaseCredentials(): { url: string; anonKey: string; source: 'env' | 'runtime' | 'none' } {
  if (ENV_SUPABASE_URL && ENV_SUPABASE_ANON_KEY && !ENV_SUPABASE_URL.includes('your-supabase-url')) {
    return { url: ENV_SUPABASE_URL, anonKey: ENV_SUPABASE_ANON_KEY, source: 'env' };
  }
  const runtime = getRuntimeSupabaseConfig();
  if (runtime) {
    return { url: runtime.url, anonKey: runtime.anonKey, source: 'runtime' };
  }
  return { url: '', anonKey: '', source: 'none' };
}

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

export function getSupabaseClient(): SupabaseClient | null {
  const creds = getActiveSupabaseCredentials();
  if (!creds.url || !creds.anonKey) {
    cachedClient = null;
    cachedKeySignature = '';
    return null;
  }
  const sig = `${creds.url}::${creds.anonKey}`;
  if (!cachedClient || cachedKeySignature !== sig) {
    cachedClient = createClient(creds.url, creds.anonKey);
    cachedKeySignature = sig;
  }
  return cachedClient;
}

export function saveRuntimeSupabaseConfig(url: string, anonKey: string): void {
  localStorage.setItem(
    RUNTIME_CONFIG_KEY,
    JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() })
  );
  cachedClient = null;
  cachedKeySignature = '';
}

export function clearRuntimeSupabaseConfig(): void {
  localStorage.removeItem(RUNTIME_CONFIG_KEY);
  cachedClient = null;
  cachedKeySignature = '';
}

export const isSupabaseConfigured = Boolean(getActiveSupabaseCredentials().source !== 'none');
export const supabase = getSupabaseClient();

/**
 * COMPLETE SQL SCHEMA FOR SUPABASE LIVE SYNC (Execute in Supabase SQL Editor):
 */
export const SUPABASE_SQL_SCHEMA = `-- 1. Vehicles Table (24H / 12H / Driver Rates)
CREATE TABLE IF NOT EXISTS vehicles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  category TEXT NOT NULL,
  transmission TEXT NOT NULL,
  seats INT NOT NULL,
  luggage INT NOT NULL,
  fuel_type TEXT NOT NULL,
  mileage TEXT,
  image TEXT NOT NULL,
  features JSONB DEFAULT '[]'::jsonb,
  self_drive_available BOOLEAN DEFAULT true,
  chauffeur_available BOOLEAN DEFAULT true,
  price_24h NUMERIC NOT NULL DEFAULT 2999,
  price_12h NUMERIC NOT NULL DEFAULT 1999,
  km_limit_24h INT DEFAULT 250,
  km_limit_12h INT DEFAULT 150,
  driver_fee_24h NUMERIC DEFAULT 1499,
  driver_fee_12h NUMERIC DEFAULT 899,
  self_drive_price_per_day NUMERIC NOT NULL,
  chauffeur_price_per_day NUMERIC NOT NULL,
  security_deposit NUMERIC NOT NULL DEFAULT 10000,
  km_limit_per_day INT DEFAULT 250,
  extra_km_rate NUMERIC DEFAULT 6,
  extra_km_rate_with_driver NUMERIC DEFAULT 8,
  is_available BOOLEAN DEFAULT true,
  rating NUMERIC DEFAULT 4.9,
  trips_completed INT DEFAULT 0,
  is_popular BOOLEAN DEFAULT false,
  is_airport_special BOOLEAN DEFAULT false,
  tagline TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  booking_reference TEXT UNIQUE NOT NULL,
  rental_type TEXT NOT NULL,
  package_duration TEXT DEFAULT '24h',
  vehicle_id TEXT,
  vehicle_name TEXT NOT NULL,
  vehicle_category TEXT NOT NULL,
  pickup_location TEXT NOT NULL,
  dropoff_location TEXT NOT NULL,
  is_airport_pickup BOOLEAN DEFAULT false,
  flight_number TEXT,
  pickup_date TEXT NOT NULL,
  pickup_time TEXT NOT NULL,
  return_date TEXT NOT NULL,
  return_time TEXT NOT NULL,
  rental_duration_days INT NOT NULL,
  included_km INT DEFAULT 250,
  driver_fee NUMERIC DEFAULT 0,
  base_amount NUMERIC NOT NULL,
  gst_amount NUMERIC DEFAULT 0,
  security_deposit NUMERIC DEFAULT 0,
  total_estimated_amount NUMERIC NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  driving_license_number TEXT,
  special_requests TEXT,
  status TEXT DEFAULT 'Pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Business Settings Table (Single Row ID='default')
CREATE TABLE IF NOT EXISTS business_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Enable Row Level Security & Policies
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read vehicles" ON vehicles;
CREATE POLICY "Public read vehicles" ON vehicles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public write vehicles" ON vehicles;
CREATE POLICY "Public write vehicles" ON vehicles FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read settings" ON business_settings;
CREATE POLICY "Public read settings" ON business_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public write settings" ON business_settings;
CREATE POLICY "Public write settings" ON business_settings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert bookings" ON bookings;
CREATE POLICY "Public insert bookings" ON bookings FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public read bookings" ON bookings;
CREATE POLICY "Public read bookings" ON bookings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public update bookings" ON bookings;
CREATE POLICY "Public update bookings" ON bookings FOR UPDATE USING (true);`;
