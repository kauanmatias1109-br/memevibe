import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Trash2, Edit, Share2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Video } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../ui/Card';

interface VideoCardProps {
  video: Video;
  onLike: (videoId: string) => void;
  onComment: (videoId: string) => void;
  onDelete?: (video: Video) => void;
  onEdit?: (video: Video) => void;
  onProfileClick?: (userId: string) => void;
  isLiked: boolean;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onLike,
  onComment,
  onDelete,
  onEdit,
  onProfileClick,
  isLiked,
}) => {
  const { user, profile } = useAuth();
  const [showVideo, setShowVideo] = useState(false);
  const [firstFrame, setFirstFrame] = useState<string | null>(null);
  const isOwner = user?.id === video.user_id;

  // Extrair primeiro frame do vídeo quando não tiver thumbnail
  useEffect(() => {
    if (!video.thumbnail_url && video.video_url && !video.video_url.includes('youtube.com') && !video.video_url.includes('youtu.be')) {
      const extractFirstFrame = async () => {
        try {
          const video_element = document.createElement('video');
          video_element.src = video.video_url;
          video_element.crossOrigin = 'anonymous';
          
          video_element.onloadedmetadata = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video_element.videoWidth;
            canvas.height = video_element.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(video_element, 0, 0);
              setFirstFrame(canvas.toDataURL('image/jpeg', 0.7));
            }
          };

          video_element.onerror = () => {
            console.log('Não foi possível carregar o vídeo para extrair o primeiro frame');
          };
        } catch (err) {
          console.log('Erro ao extrair primeiro frame:', err);
        }
      };

      extractFirstFrame();
    }
  }, [video.thumbnail_url, video.video_url]);

  const getVideoEmbedUrl = (url: string) => {
    // YouTube
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const videoId = url.includes('youtu.be')
        ? url.split('youtu.be/')[1]
        : new URL(url).searchParams.get('v');
      return `https://www.youtube.com/embed/${videoId}`;
    }
    // Direct video URL
    return url;
  };

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <button
          onClick={() => onProfileClick?.(video.user_id)}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity flex-1 text-left"
        >
          {video.profile?.avatar_url ? (
            <img
              src={video.profile.avatar_url}
              alt={video.profile.display_name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-pink-500 flex items-center justify-center text-white dark:text-white font-bold">
              {video.profile?.display_name?.[0]?.toUpperCase() || '?'}
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">
              {video.profile?.display_name || 'Usuário'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              @{video.profile?.username || 'usuario'} •{' '}
              {formatDistanceToNow(new Date(video.created_at), {
                addSuffix: true,
                locale: ptBR,
              })}
            </p>
          </div>
        </button>
        {isOwner && (
          <div className="flex gap-2">
            {onEdit && (
              <button
                onClick={() => onEdit(video)}
                className="p-2 bg-[#FACC15]/10 hover:bg-[#FACC15]/20 rounded-lg transition-colors"
              >
                <Edit className="w-4 h-4 text-[#FACC15]" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(video)}
                className="p-2 bg-[#EC4899]/10 hover:bg-[#EC4899]/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4 text-[#EC4899]" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
          {video.title}
        </h3>
        {video.description && (
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
            {video.description}
          </p>
        )}
        <span className="inline-block px-2 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs rounded-full">
          {video.category}
        </span>
      </div>

      {/* Video/Thumbnail */}
      <div className="relative bg-gray-900 aspect-video">
        {showVideo ? (
          <iframe
            src={getVideoEmbedUrl(video.video_url)}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div
            className="w-full h-full cursor-pointer flex items-center justify-center bg-cover bg-center"
            style={{
              backgroundImage: video.thumbnail_url
                ? `url(${video.thumbnail_url})`
                : firstFrame
                ? `url(${firstFrame})`
                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
            onClick={() => setShowVideo(true)}
          >
            <div className="w-16 h-16 bg-[#020617]/90 rounded-full flex items-center justify-center">
              <div className="w-0 h-0 border-t-8 border-t-transparent border-l-12 border-l-violet-600 border-b-8 border-b-transparent ml-1" />
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 flex items-center gap-6">
        <button
          onClick={() => onLike(video.id)}
          className="flex items-center gap-2 group"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isLiked
                ? 'fill-pink-500 text-pink-500'
                : 'text-gray-600 dark:text-gray-400 group-hover:text-pink-500'
            }`}
          />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {video.likes_count}
          </span>
        </button>

        <button
          onClick={() => onComment(video.id)}
          className="flex items-center gap-2 group"
        >
          <MessageCircle className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-violet-500 transition-colors" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {video.comments_count}
          </span>
        </button>

        <button className="flex items-center gap-2 group ml-auto">
          <Share2 className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-violet-500 transition-colors" />
        </button>
      </div>
    </Card>
  );
};
