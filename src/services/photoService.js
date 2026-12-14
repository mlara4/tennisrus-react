import { requireSupabase } from '../lib/supabase';

const BUCKET = 'tennisrus-photos';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

export async function getPublishedPhotos() {
  const { data, error } = await requireSupabase()
    .from('photos')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getAdminPhotos() {
  const { data, error } = await requireSupabase()
    .from('photos')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function uploadPhoto(file, title, description) {
  const client = requireSupabase();
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed.');
  }
  if (file.size > MAX_SIZE) throw new Error('Image size must not exceed 5 MB.');

  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError || !userData.user) throw new Error('You must be logged in.');
  if (userData.user.app_metadata?.role !== 'admin') {
    throw new Error('Administrator access required.');
  }

  const extension = file.type.split('/')[1];
  const storagePath = `${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await client.storage
    .from(BUCKET)
    .upload(storagePath, file, { contentType: file.type, upsert: false });
  if (uploadError) throw uploadError;

  const { data: publicData } = client.storage.from(BUCKET).getPublicUrl(storagePath);
  const { data, error: insertError } = await client
    .from('photos')
    .insert({
      title,
      description,
      image_url: publicData.publicUrl,
      storage_path: storagePath,
      uploaded_by: userData.user.id,
      is_published: true,
    })
    .select()
    .single();

  if (insertError) {
    await client.storage.from(BUCKET).remove([storagePath]);
    throw insertError;
  }
  return data;
}

export async function updatePhotoPublication(photoId, published) {
  const { data, error } = await requireSupabase()
    .from('photos')
    .update({ is_published: published })
    .eq('id', photoId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePhoto(photo) {
  const client = requireSupabase();
  const { error: storageError } = await client.storage
    .from(BUCKET)
    .remove([photo.storage_path]);
  if (storageError) throw storageError;

  const { error: databaseError } = await client
    .from('photos')
    .delete()
    .eq('id', photo.id);
  if (databaseError) throw databaseError;
  return { storageCleanupFailed: false };
}
