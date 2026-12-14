import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    'Supabase is not configured. Copy .env.example to .env.local and add your existing project URL and publishable/anon key.',
  );
}

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env.local file.');
  }
  return supabase;
}
