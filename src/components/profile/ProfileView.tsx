import React, { useState, useEffect } from 'react';
import { Calendar, Heart, MessageCircle, Settings, Trash2, Edit, AlertTriangle, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase, Profile, Video } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { VideoForm, VideoFormData } from '../video/VideoForm';
import { uploadVideo, uploadThumbnail } from '../../lib/storage';

interface ProfileViewProps {
  userId: string;
  onEdit?: () => void;
  onVideoClick?: (videoId: string) => void;
  onNavigateBack?: () => void;
  onNavigateToChat?: (userId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userId,
  onEdit,
  onVideoClick,
  onNavigateBack,
  onNavigateToChat,
}) => {
  const { user, profile: authProfile } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [stats, setStats] = useState({
    postsCount: 0,
    followersCount: 0,
    followingCount: 0,
  });
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedEditVideo, setSelectedEditVideo] = useState<Video | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<Video | null>(null);

  const isOwnProfile = user?.id === userId;

  useEffect(() => {
    loadProfile();
    loadVideos();
    loadStats();
    if (user && !isOwnProfile) {
      checkFollowing();
    }
  }, [userId, user, isOwnProfile]);

  // Sincronizar com authProfile quando for o próprio perfil
  useEffect(() => {
    if (isOwnProfile && authProfile) {
      setProfile(authProfile);
    }
  }, [authProfile, isOwnProfile]);

  const loadProfile = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (!error && data) {
      setProfile(data);
    }
    setLoading(false);
  };

  const loadVideos = async () => {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setVideos(data);
      setStats((prev) => ({ ...prev, postsCount: data.length }));
    }
  };

  const loadStats = async () => {
    // Load followers count
    const { count: followersCount } = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('following_id', userId);

    // Load following count
    const { count: followingCount } = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('follower_id', userId);

    setStats((prev) => ({
      ...prev,
      followersCount: followersCount || 0,
      followingCount: followingCount || 0,
    }));
  };

  const checkFollowing = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_id', user.id)
      .eq('following_id', userId)
      .single();

    setIsFollowing(!!data);
  };

  const handleFollow = async () => {
    if (!user) return;

    if (isFollowing) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', userId);
    } else {
      await supabase.from('follows').insert({
        follower_id: user.id,
        following_id: userId,
      });
    }

    setIsFollowing(!isFollowing);
    loadStats();
  };

  const handleDeleteVideo = (video: Video) => {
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

  const handleEditVideo = (video: Video) => {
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
    return <div className="text-center py-8">Carregando...</div>;
  }

  if (!profile) {
    return <div className="text-center py-8">Perfil não encontrado</div>;
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      {onNavigateBack && (
        <button
          onClick={onNavigateBack}
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
      )}

      {/* Profile Header */}
      <Card>
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
            {/* Avatar */}
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.display_name}
                className="w-24 h-24 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-pink-500 flex items-center justify-center text-white dark:text-white text-4xl font-bold flex-shrink-0">
                {profile.display_name?.[0]?.toUpperCase() || '?'}
              </div>
            )}

            {/* Info */}
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {profile.display_name}
                </h1>
                {isOwnProfile && onEdit && (
                  <Button size="sm" variant="outline" onClick={onEdit}>
                    <Settings className="w-4 h-4 mr-2" />
                    Editar perfil
                  </Button>
                )}
                {!isOwnProfile && user && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={isFollowing ? 'outline' : 'primary'}
                      onClick={handleFollow}
                    >
                      {isFollowing ? 'Seguindo' : 'Seguir'}
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => onNavigateToChat?.(userId)}
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Mensagem
                    </Button>
                  </div>
                )}
              </div>

              <p className="text-gray-600 dark:text-gray-400 mb-1">
                @{profile.username}
              </p>

              {profile.bio && (
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  {profile.bio}
                </p>
              )}

              <div className="flex flex-wrap gap-4 text-sm">
                {profile.favorite_humor_style && (
                  <div className="flex items-center gap-1" style={{ color: '#EC4899' }}>
                    <Heart className="w-4 h-4" />
                    {profile.favorite_humor_style}
                  </div>
                )}
                <div className="flex items-center gap-1" style={{ color: '#EC4899' }}>
                  <Calendar className="w-4 h-4" />
                  Membro desde{' '}
                  {formatDistanceToNow(new Date(profile.created_at), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex gap-6">
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.postsCount}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Posts</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.followersCount}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Seguidores
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.followingCount}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Seguindo
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Videos Grid */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Vídeos publicados
        </h2>
        {videos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {videos.map((video) => (
              <div
                key={video.id}
                className="aspect-video rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700 relative group"
              >
                <button
                  onClick={() => onVideoClick?.(video.id)}
                  className="absolute inset-0 hover:opacity-80 transition-opacity w-full h-full"
                  style={{
                    backgroundImage: video.thumbnail_url
                      ? `url(${video.thumbnail_url})`
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="flex items-center justify-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {video.likes_count}
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        {video.comments_count}
                      </div>
                    </div>
                  </div>
                </div>
                {isOwnProfile && (
                  <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditVideo(video);
                      }}
                      className="p-2 bg-[#FACC15] hover:bg-[#FACC15]/90 text-[#020617] rounded-full transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteVideo(video);
                      }}
                      className="p-2 bg-[#EC4899] hover:bg-[#EC4899]/90 text-white rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            Nenhum vídeo publicado ainda
          </p>
        )}
      </div>

      {/* Edit Video Modal */}
      <Modal
        isOpen={selectedEditVideo !== null}
        onClose={() => setSelectedEditVideo(null)}
        title="Editar vídeo"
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
        isOpen={videoToDelete !== null}
        onClose={() => setVideoToDelete(null)}
      >
        {videoToDelete && (
          <div className="bg-[#020617] rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 dark:bg-red-900 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Deletar vídeo?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Esta ação não pode ser desfeita
                </p>
              </div>
            </div>

            <p className="text-gray-700 dark:text-gray-300">
              Tem certeza que deseja deletar "{videoToDelete.title}"?
            </p>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setVideoToDelete(null)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleConfirmDelete}
                style={{ backgroundColor: '#EC4899', color: '#ffffff' }}
                className="flex-1"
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
