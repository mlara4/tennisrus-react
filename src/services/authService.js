import { requireSupabase } from '../lib/supabase';

export async function loginAdmin(email, password) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;

  if (data.user?.app_metadata?.role !== 'admin') {
    await client.auth.signOut();
    throw new Error('Administrator access denied.');
  }
  return data.user;
}

export async function isAdmin() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  return !error && Boolean(data.user) && data.user.app_metadata?.role === 'admin';
}

export async function logoutAdmin() {
  const { error } = await requireSupabase().auth.signOut();
  if (error) throw error;
}
