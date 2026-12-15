import { requireSupabase } from '../lib/supabase';

const BUCKET = 'tennisrus-videos';
const MAX_SIZE = 100 * 1024 * 1024;
const ALLOWED_TYPES = ['video/mp4'];

function isAdminUser(user) {
  return user?.app_metadata?.role === 'admin';
}

function youtubeId(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'youtu.be') return parsed.pathname.slice(1).split('/')[0];
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname)) {
      if (parsed.pathname === '/watch') return parsed.searchParams.get('v');
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (['embed', 'shorts', 'live'].includes(parts[0])) return parts[1] || null;
    }
  } catch { return null; }
  return null;
}

export function getYouTubeEmbedUrl(url) {
  const id = youtubeId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
}

export function validateYouTubeUrl(url) {
  return Boolean(getYouTubeEmbedUrl(url));
}

async function requireAdmin() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  if (error || !isAdminUser(data?.user)) throw new Error('Administrator access required.');
  return { client, user: data.user };
}

export async function getPublishedVideos() {
  const { data, error } = await requireSupabase()
    .from('videos').select('*').eq('is_published', true).order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getAdminVideos() {
  const { client } = await requireAdmin();
  const { data, error } = await client.from('videos').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createVideo({ title, description, videoType, youtubeUrl, file }) {
  const { client, user } = await requireAdmin();
  let storagePath = null;
  let sourceUrl = youtubeUrl?.trim() || null;

  if (videoType === 'youtube') {
    if (!validateYouTubeUrl(sourceUrl)) throw new Error('Enter a valid YouTube video URL.');
  } else {
    if (!file || file.type !== 'video/mp4') throw new Error('Please select an MP4 video.');
    if (file.size > MAX_SIZE) throw new Error('MP4 files must not exceed 100 MB.');
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension !== 'mp4') throw new Error('Please select an .mp4 file.');
    storagePath = `${crypto.randomUUID()}.mp4`;
    const { error } = await client.storage.from(BUCKET).upload(storagePath, file, {
      contentType: 'video/mp4', upsert: false,
    });
    if (error) throw error;
    sourceUrl = client.storage.from(BUCKET).getPublicUrl(storagePath).data.publicUrl;
  }

  const { data, error } = await client.from('videos').insert({
    title: title.trim(),
    description: description?.trim() || null,
    video_type: videoType,
    video_url: sourceUrl,
    storage_path: storagePath,
    uploaded_by: user.id,
    is_published: true,
  }).select().single();

  if (error) {
    if (storagePath) await client.storage.from(BUCKET).remove([storagePath]);
    throw error;
  }
  return data;
}

export async function updateVideoPublication(videoId, published) {
  const { client } = await requireAdmin();
  const { data, error } = await client.from('videos')
    .update({ is_published: published }).eq('id', videoId).select().single();
  if (error) throw error;
  return data;
}

export async function deleteVideo(video) {
  const { client } = await requireAdmin();
  if (video.storage_path) {
    const { error } = await client.storage.from(BUCKET).remove([video.storage_path]);
    if (error) throw error;
  }
  const { error } = await client.from('videos').delete().eq('id', video.id);
  if (error) throw error;
}
