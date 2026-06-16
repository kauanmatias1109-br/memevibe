import React from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { VideoForm, VideoFormData } from '../components/video/VideoForm';
import { Card } from '../components/ui/Card';
import { uploadVideo, uploadThumbnail } from '../lib/storage';

interface CreatePageProps {
  onSuccess: () => void;
}

export const CreatePage: React.FC<CreatePageProps> = ({ onSuccess }) => {
  const { user } = useAuth();

  const handleSubmit = async (data: VideoFormData) => {
    if (!user) throw new Error('Não autenticado');

    let videoUrl = data.video_url;
    let thumbnailUrl = data.thumbnail_url;
    const tempId = crypto.randomUUID().split('-')[0];

    // Se é upload, fazer o upload do vídeo
    if (data.videoFile) {
      const uploadedUrl = await uploadVideo(user.id, tempId, data.videoFile);
      if (!uploadedUrl) {
        throw new Error('Erro ao fazer upload do vídeo');
      }
      videoUrl = uploadedUrl;
    }

    // Fazer upload da thumbnail se houver arquivo
    if (data.thumbnailFile) {
      const uploadedThumbnailUrl = await uploadThumbnail(user.id, tempId, data.thumbnailFile);
      if (!uploadedThumbnailUrl) {
        throw new Error('Erro ao fazer upload da thumbnail');
      }
      thumbnailUrl = uploadedThumbnailUrl;
    }

    const { error } = await supabase.from('videos').insert({
      user_id: user.id,
      title: data.title,
      description: data.description,
      video_url: videoUrl,
      thumbnail_url: thumbnailUrl || null,
      category: data.category,
      status: data.status,
      likes_count: 0,
      comments_count: 0,
    });

    if (error) throw error;

    onSuccess();
  };

  return (
    <div className="max-w-2xl mx-auto bg-[#020617] rounded-lg p-6">
      <Card>
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Compartilhar novo vídeo
          </h2>
          <VideoForm onSubmit={handleSubmit} onCancel={onSuccess} />
        </div>
      </Card>
    </div>
  );
};
