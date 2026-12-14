import { requireSupabase } from '../lib/supabase';

export async function getPlayers({ search = '', skillLevel = 'all', city = '' } = {}) {
  let query = requireSupabase()
    .from('players')
    .select('id, display_name, city, state, zip_code, ntrp_rating, playing_style, preferred_format, bio, photo_url, is_public')
    .eq('is_public', true)
    .order('display_name', { ascending: true });

  if (skillLevel !== 'all') query = query.eq('ntrp_rating', Number(skillLevel));
  if (city.trim()) query = query.ilike('city', `%${city.trim()}%`);
  if (search.trim()) {
    const term = search.trim().replace(/[,%()]/g, ' ');
    query = query.or(`display_name.ilike.%${term}%,bio.ilike.%${term}%,playing_style.ilike.%${term}%`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getPlayerById(id) {
  const { data, error } = await requireSupabase()
    .from('players')
    .select('*')
    .eq('id', id)
    .eq('is_public', true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getUpcomingEvents() {
  const { data, error } = await requireSupabase()
    .from('events')
    .select('*')
    .eq('status', 'published')
    .gte('starts_at', new Date().toISOString())
    .order('starts_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

const PHOTO_BUCKET = 'tennisrus-photos';
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

async function requireAdminClient() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) throw new Error('Please sign in as an administrator.');
  if (data.user.app_metadata?.role !== 'admin') throw new Error('Administrator access required.');
  return client;
}

async function uploadCommunityPhoto(client, file, folder) {
  if (!file) return null;
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Use a JPEG, PNG, or WebP image.');
  if (file.size > MAX_IMAGE_SIZE) throw new Error('Image size must not exceed 5 MB.');
  const extension = file.type.split('/')[1];
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await client.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  const { data } = client.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function getAdminPlayers() {
  const client = await requireAdminClient();
  const { data, error } = await client.from('players').select('*').order('display_name');
  if (error) throw error;
  return data ?? [];
}

export async function savePlayer(values, photoFile, existing = null) {
  const client = await requireAdminClient();
  let uploaded = null;
  if (photoFile) uploaded = await uploadCommunityPhoto(client, photoFile, 'players');
  const payload = {
    display_name: values.display_name.trim(), city: values.city.trim() || null,
    state: values.state.trim() || null, zip_code: values.zip_code.trim() || null,
    ntrp_rating: values.ntrp_rating ? Number(values.ntrp_rating) : null,
    playing_style: values.playing_style.trim() || null,
    preferred_format: values.preferred_format || null, bio: values.bio.trim() || null,
    is_public: Boolean(values.is_public),
    ...(uploaded ? { photo_url: uploaded.url, photo_storage_path: uploaded.path } : {}),
  };
  const request = existing
    ? client.from('players').update(payload).eq('id', existing.id)
    : client.from('players').insert(payload);
  const { data, error } = await request.select().single();
  if (error) {
    if (uploaded) await client.storage.from(PHOTO_BUCKET).remove([uploaded.path]);
    throw error;
  }
  if (uploaded && existing?.photo_storage_path) {
    await client.storage.from(PHOTO_BUCKET).remove([existing.photo_storage_path]);
  }
  return data;
}

export async function setPlayerPublication(playerId, isPublic) {
  const client = await requireAdminClient();
  const { data, error } = await client.from('players').update({ is_public: isPublic }).eq('id', playerId).select().single();
  if (error) throw error;
  return data;
}

export async function deletePlayer(player) {
  const client = await requireAdminClient();
  const { error } = await client.from('players').delete().eq('id', player.id);
  if (error) throw error;
  if (player.photo_storage_path) {
    const { error: storageError } = await client.storage.from(PHOTO_BUCKET).remove([player.photo_storage_path]);
    if (storageError) throw new Error(`Player was deleted, but the profile photo could not be removed: ${storageError.message}`);
  }
}

export async function getAdminEvents() {
  const client = await requireAdminClient();
  const { data, error } = await client.from('events').select('*').order('starts_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function saveEvent(values, existing = null) {
  const client = await requireAdminClient();
  const payload = {
    title: values.title.trim(), description: values.description.trim() || null,
    event_type: values.event_type.trim() || 'Social Play',
    starts_at: new Date(values.starts_at).toISOString(),
    ends_at: values.ends_at ? new Date(values.ends_at).toISOString() : null,
    venue_name: values.venue_name.trim() || null, address: values.address.trim() || null,
    city: values.city.trim() || null, state: values.state.trim() || null,
    zip_code: values.zip_code.trim() || null, skill_level: values.skill_level.trim() || null,
    max_players: values.max_players ? Number(values.max_players) : null,
    registration_url: values.registration_url.trim() || null,
    status: values.status,
  };
  const request = existing
    ? client.from('events').update(payload).eq('id', existing.id)
    : client.from('events').insert(payload);
  const { data, error } = await request.select().single();
  if (error) throw error;
  return data;
}

export async function deleteEvent(eventId) {
  const client = await requireAdminClient();
  const { error } = await client.from('events').delete().eq('id', eventId);
  if (error) throw error;
}
