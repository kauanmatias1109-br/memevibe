import React, { useState, useEffect } from 'react';
import { Video } from '../../lib/supabase';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { FileUpload } from '../ui/FileUpload';

interface VideoFormProps {
  video?: Video;
  onSubmit: (data: VideoFormData) => Promise<void>;
  onCancel: () => void;
}

export interface VideoFormData {
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  category: string;
  status: 'published' | 'draft' | 'archived';
  videoFile?: File;
  thumbnailFile?: File;
}

const humorCategories = [
  'Memes',
  'Reações',
  'Comédia',
  'Paródias',
  'Fails',
  'Animais',
  'Gaming',
  'Random',
];

export const VideoForm: React.FC<VideoFormProps> = ({
  video,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<VideoFormData>({
    title: '',
    description: '',
    video_url: '',
    thumbnail_url: '',
    category: 'Memes',
    status: video ? video.status : 'published',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sourceType, setSourceType] = useState<'url' | 'upload'>('url');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  useEffect(() => {
    if (video) {
      setFormData({
        title: video.title,
        description: video.description || '',
        video_url: video.video_url,
        thumbnail_url: video.thumbnail_url || '',
        category: video.category,
        status: video.status,
      });
    }
  }, [video]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validar vídeo apenas quando criando novo (não quando editando)
      if (!video) {
        if (sourceType === 'upload' && !videoFile) {
          setError('Selecione um arquivo de vídeo para upload');
          setLoading(false);
          return;
        }
        
        if (sourceType === 'url' && !formData.video_url) {
          setError('Informe a URL do vídeo');
          setLoading(false);
          return;
        }
      }

      const submitData: VideoFormData = {
        ...formData,
        videoFile: videoFile || undefined,
        thumbnailFile: thumbnailFile || undefined,
      };

      await onSubmit(submitData);
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar vídeo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <Input
        label="Título"
        placeholder="Um título engraçado para seu vídeo"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        required
      />

      <Textarea
        label="Descrição"
        placeholder="Conte mais sobre esse vídeo hilário..."
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        rows={3}
        className="bg-[#020617] border-[#7C3AED] text-white placeholder:text-gray-400 focus:ring-0 focus:border-[#7C3AED]"
        style={{ backgroundColor: '#020617', borderColor: '#7C3AED', color: '#ffffff' }}
      />

      {!video && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Fonte do Vídeo
            </label>
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setSourceType('url')}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                  sourceType === 'url'
                    ? 'bg-violet-500 text-white dark:text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                Via URL
              </button>
              <button
                type="button"
                onClick={() => setSourceType('upload')}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                  sourceType === 'upload'
                    ? 'bg-violet-500 text-white dark:text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                Upload de Arquivo
              </button>
            </div>
          </div>

          {sourceType === 'url' ? (
            <Input
              label="URL do Vídeo"
              placeholder="https://youtube.com/watch?v=... ou link direto"
              value={formData.video_url}
              onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
              required
              type="url"
            />
          ) : (
            <FileUpload
              label="Arquivo de Vídeo"
              accept="video/mp4,video/webm,video/ogg,video/quicktime"
              maxSize={100}
              type="video"
              onFileSelect={(file) => {
                setVideoFile(file);
                // Limpar a URL quando um arquivo é selecionado
                setFormData({ ...formData, video_url: '' });
              }}
              onFileRemove={() => {
                setVideoFile(null);
              }}
              preview={videoFile?.name}
            />
          )}
        </>
      )}

      <FileUpload
        label="Thumbnail do Vídeo (opcional)"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        maxSize={5}
        type="image"
        onFileSelect={(file) => {
          setThumbnailFile(file);
        }}
        onFileRemove={() => {
          setThumbnailFile(null);
        }}
        preview={thumbnailFile?.name}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Categoria
        </label>
        <select
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          className="w-full px-3 py-2 border rounded-lg bg-[#020617] border-[#7C3AED] text-white placeholder:text-gray-400 focus:outline-none focus:ring-0 focus:border-[#7C3AED]"
          required
        >
          {humorCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1" disabled={loading}>
          {loading ? 'Salvando...' : video ? 'Atualizar' : 'Publicar'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
};
