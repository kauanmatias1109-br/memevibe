import React, { useState, useEffect } from 'react';
import { supabase, Video } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { VideoCard } from '../components/video/VideoCard';
import { CommentsList } from '../components/video/CommentsList';
import { VideoForm, VideoFormData } from '../components/video/VideoForm';
import { Modal } from '../components/ui/Modal';
import { VideoCardSkeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { AlertTriangle } from 'lucide-react';
import { uploadVideo, uploadThumbnail } from '../lib/storage';

interface FeedPageProps {
  onNavigateToChat?: (userId: string) => void;
  onNavigateToUserProfile?: (userId: string) => void;
}

export const FeedPage: React.FC<FeedPageProps> = ({ onNavigateToChat, onNavigateToUserProfile }) => {
  const { user } = useAuth();
  const [videos, setVideos] = useState<Video[]>([]);
  const [likedVideos, setLikedVideos] = useState<Set<string>>(new Set());
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [selectedEditVideo, setSelectedEditVideo] = useState<Video | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVideos();
    if (user) {
      loadLikedVideos();
    }
  }, [user]);

  const loadVideos = async () => {
    const { data, error } = await supabase
      .from('videos')
      .select(`
        *,
        profile:profiles(*)
      `)
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setVideos(data);
    }
    setLoading(false);
  };

  const loadLikedVideos = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('likes')
      .select('video_id')
      .eq('user_id', user.id);

    if (data) {
      setLikedVideos(new Set(data.map((like) => like.video_id)));
    }
  };

  const handleLike = async (videoId: string) => {
    if (!user) return;

    const isLiked = likedVideos.has(videoId);

    if (isLiked) {
      // Unlike
      await supabase
        .from('likes')
        .delete()
        .eq('user_id', user.id)
        .eq('video_id', videoId);

      setLikedVideos((prev) => {
        const next = new Set(prev);
        next.delete(videoId);
        return next;
      });

      // Update count
      setVideos((prev) =>
        prev.map((v) =>
          v.id === videoId ? { ...v, likes_count: v.likes_count - 1 } : v
        )
      );
    } else {
      // Like
      await supabase.from('likes').insert({
        user_id: user.id,
        video_id: videoId,
      });

      setLikedVideos((prev) => new Set(prev).add(videoId));

      // Update count
      setVideos((prev) =>
        prev.map((v) =>
          v.id === videoId ? { ...v, likes_count: v.likes_count + 1 } : v
        )
      );
    }
  };

  const handleComment = (videoId: string) => {
    setSelectedVideoId((prev) => (prev === videoId ? null : videoId));
  };

  const handleViewProfile = (userId: string) => {
    if (userId === user?.id) return; // Não abrir para próprio perfil
    onNavigateToUserProfile?.(userId);
  };

  const handleDelete = (video: Video) => {
    setVideoToDelete(video);
  };

  const handleConfirmDelete = async () => {
    if (!videoToDelete) return;

    const { error } = await supabase
      .from('videos')
      .delete()
      .eq('id', videoToDelete.id);

    if (!error) {
      setVideos((prev) => prev.filter((v) => v.id !== videoToDelete.id));
      setVideoToDelete(null);
    }
  };

  const handleEdit = (video: Video) => {
    setSelectedEditVideo(video);
  };

  const handleEditSubmit = async (formData: VideoFormData) => {
    if (!user || !selectedEditVideo) return;

    try {
      let videoUrl = formData.video_url;
      let thumbnailUrl = formData.thumbnail_url;

      // Upload novo vídeo se fornecido
      if (formData.videoFile) {
        videoUrl = await uploadVideo(user.id, selectedEditVideo.id, formData.videoFile);
      }

      // Upload nova thumbnail se fornecida
      if (formData.thumbnailFile) {
        thumbnailUrl = await uploadThumbnail(user.id, selectedEditVideo.id, formData.thumbnailFile);
      }

      // Atualizar vídeo no banco
      const { error } = await supabase
        .from('videos')
        .update({
          title: formData.title,
          description: formData.description,
          video_url: videoUrl,
          thumbnail_url: thumbnailUrl || null,
          category: formData.category,
          status: formData.status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedEditVideo.id);

      if (!error) {
        // Atualizar estado local
        setVideos((prev) =>
          prev.map((v) =>
            v.id === selectedEditVideo.id
              ? {
                  ...v,
                  title: formData.title,
                  description: formData.description,
                  video_url: videoUrl,
                  thumbnail_url: thumbnailUrl || null,
                  category: formData.category,
                  status: formData.status,
                }
              : v
          )
        );
        setSelectedEditVideo(null);
      }
    } catch (err) {
      console.error('Erro ao editar vídeo:', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <VideoCardSkeleton />
        <VideoCardSkeleton />
        <VideoCardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 bg-[#020617] rounded-lg p-6">
      {videos.length > 0 ? (
        videos.map((video) => (
          <div key={video.id}>
            <VideoCard
              video={video}
              onLike={handleLike}
              onComment={handleComment}
              onDelete={handleDelete}
              onEdit={handleEdit}
              onProfileClick={handleViewProfile}
              isLiked={likedVideos.has(video.id)}
            />

            {selectedVideoId === video.id && (
              <div className="mt-4">
                <CommentsList videoId={video.id} />
              </div>
            )}
          </div>
        ))
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Nenhum vídeo ainda
          </p>
          <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
            Seja o primeiro a compartilhar um meme!
          </p>
        </div>
      )}

      <Modal
        isOpen={!!selectedEditVideo}
        onClose={() => setSelectedEditVideo(null)}
        title="Editar Vídeo"
        size="lg"
      >
        {selectedEditVideo && (
          <VideoForm
            video={selectedEditVideo}
            onSubmit={handleEditSubmit}
            onCancel={() => setSelectedEditVideo(null)}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!videoToDelete}
        onClose={() => setVideoToDelete(null)}
        title="Deletar Vídeo"
        size="sm"
      >
        {videoToDelete && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Deletar vídeo?
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Tem certeza que deseja deletar o vídeo "{videoToDelete.title}"?
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                  Esta ação não pode ser desfeita.
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => setVideoToDelete(null)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleConfirmDelete}
                style={{ backgroundColor: '#EC4899', color: '#ffffff' }}
              >
                Deletar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
