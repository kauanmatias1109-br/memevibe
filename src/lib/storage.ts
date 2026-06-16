import { supabase } from './supabase';

/**
 * Upload de avatar do usuário
 * @param userId ID do usuário
 * @param file Arquivo de imagem
 * @returns URL pública do avatar ou null em caso de erro
 */
export async function uploadAvatar(userId: string, file: File): Promise<string | null> {
  try {
    // Validar tipo de arquivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      throw new Error('Tipo de arquivo inválido. Use JPG, PNG, GIF ou WEBP.');
    }

    // Validar tamanho (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('Arquivo muito grande. Máximo: 5MB');
    }

    // Gerar nome único
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/avatar.${fileExt}`;

    // Deletar avatar anterior se existir
    await supabase.storage
      .from('avatars')
      .remove([fileName]);

    // Upload do arquivo
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) throw uploadError;

    // Obter URL pública
    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    return data.publicUrl;
  } catch (error) {
    console.error('Error uploading avatar:', error);
    return null;
  }
}

/**
 * Upload de vídeo
 * @param userId ID do usuário
 * @param videoId ID do vídeo (gerado pelo banco)
 * @param file Arquivo de vídeo
 * @returns URL pública do vídeo ou null em caso de erro
 */
export async function uploadVideo(
  userId: string,
  videoId: string,
  file: File
): Promise<string | null> {
  try {
    // Validar tipo de arquivo
    const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
    if (!validTypes.includes(file.type)) {
      throw new Error('Tipo de arquivo inválido. Use MP4, WEBM, OGG ou MOV.');
    }

    // Validar tamanho (100MB)
    const maxSize = 100 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('Arquivo muito grande. Máximo: 100MB');
    }

    // Gerar nome do arquivo
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${videoId}.${fileExt}`;

    // Upload do arquivo
    const { error: uploadError } = await supabase.storage
      .from('videos')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // Obter URL pública
    const { data } = supabase.storage
      .from('videos')
      .getPublicUrl(fileName);

    return data.publicUrl;
  } catch (error) {
    console.error('Error uploading video:', error);
    return null;
  }
}

/**
 * Upload de thumbnail
 * @param userId ID do usuário
 * @param videoId ID do vídeo
 * @param file Arquivo de imagem
 * @returns URL pública da thumbnail ou null em caso de erro
 */
export async function uploadThumbnail(
  userId: string,
  videoId: string,
  file: File
): Promise<string | null> {
  try {
    // Validar tipo de arquivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      throw new Error('Tipo de arquivo inválido. Use JPG, PNG ou WEBP.');
    }

    // Validar tamanho (2MB)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('Arquivo muito grande. Máximo: 2MB');
    }

    // Gerar nome do arquivo
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${videoId}.${fileExt}`;

    // Upload do arquivo
    const { error: uploadError } = await supabase.storage
      .from('thumbnails')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) throw uploadError;

    // Obter URL pública
    const { data } = supabase.storage
      .from('thumbnails')
      .getPublicUrl(fileName);

    return data.publicUrl;
  } catch (error) {
    console.error('Error uploading thumbnail:', error);
    return null;
  }
}

/**
 * Deletar vídeo do storage
 * @param userId ID do usuário
 * @param videoId ID do vídeo
 * @param videoUrl URL do vídeo (para extrair extensão)
 */
export async function deleteVideo(
  userId: string,
  videoId: string,
  videoUrl: string
): Promise<void> {
  try {
    // Extrair extensão da URL
    const urlParts = videoUrl.split('.');
    const fileExt = urlParts[urlParts.length - 1].split('?')[0];
    
    const fileName = `${userId}/${videoId}.${fileExt}`;

    await supabase.storage
      .from('videos')
      .remove([fileName]);
  } catch (error) {
    console.error('Error deleting video:', error);
  }
}

/**
 * Deletar thumbnail do storage
 * @param userId ID do usuário
 * @param videoId ID do vídeo
 * @param thumbnailUrl URL da thumbnail (para extrair extensão)
 */
export async function deleteThumbnail(
  userId: string,
  videoId: string,
  thumbnailUrl: string
): Promise<void> {
  try {
    // Extrair extensão da URL
    const urlParts = thumbnailUrl.split('.');
    const fileExt = urlParts[urlParts.length - 1].split('?')[0];
    
    const fileName = `${userId}/${videoId}.${fileExt}`;

    await supabase.storage
      .from('thumbnails')
      .remove([fileName]);
  } catch (error) {
    console.error('Error deleting thumbnail:', error);
  }
}

/**
 * Deletar avatar do usuário
 * @param userId ID do usuário
 */
export async function deleteAvatar(userId: string): Promise<void> {
  try {
    // Listar todos os avatares do usuário
    const { data: files } = await supabase.storage
      .from('avatars')
      .list(userId);

    if (files && files.length > 0) {
      const filePaths = files.map(file => `${userId}/${file.name}`);
      await supabase.storage
        .from('avatars')
        .remove(filePaths);
    }
  } catch (error) {
    console.error('Error deleting avatar:', error);
  }
}

/**
 * Formatar tamanho de arquivo para exibição
 * @param bytes Tamanho em bytes
 * @returns String formatada (ex: "1.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Validar arquivo de imagem
 * @param file Arquivo
 * @param maxSizeMB Tamanho máximo em MB
 * @returns true se válido, string de erro se inválido
 */
export function validateImageFile(file: File, maxSizeMB: number = 5): true | string {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  
  if (!validTypes.includes(file.type)) {
    return 'Tipo de arquivo inválido. Use JPG, PNG, GIF ou WEBP.';
  }

  const maxSize = maxSizeMB * 1024 * 1024;
  if (file.size > maxSize) {
    return `Arquivo muito grande. Máximo: ${maxSizeMB}MB`;
  }

  return true;
}

/**
 * Validar arquivo de vídeo
 * @param file Arquivo
 * @param maxSizeMB Tamanho máximo em MB
 * @returns true se válido, string de erro se inválido
 */
export function validateVideoFile(file: File, maxSizeMB: number = 100): true | string {
  const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
  
  if (!validTypes.includes(file.type)) {
    return 'Tipo de arquivo inválido. Use MP4, WEBM, OGG ou MOV.';
  }

  const maxSize = maxSizeMB * 1024 * 1024;
  if (file.size > maxSize) {
    return `Arquivo muito grande. Máximo: ${maxSizeMB}MB`;
  }

  return true;
}
