import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { uploadAvatar } from '../../lib/storage';
import { Upload, X } from 'lucide-react';

interface ProfileEditProps {
  onClose: () => void;
}

const humorStyles = [
  'Sarcástico',
  'Nonsense',
  'Dark Humor',
  'Wholesome',
  'Irônico',
  'Absurdo',
  'Satírico',
  'Slapstick',
];

export const ProfileEdit: React.FC<ProfileEditProps> = ({ onClose }) => {
  const { profile, updateProfile, user } = useAuth();
  const [formData, setFormData] = useState({
    display_name: profile?.display_name || '',
    bio: profile?.bio || '',
    favorite_humor_style: profile?.favorite_humor_style || '',
    avatar_url: profile?.avatar_url || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let avatarUrl = formData.avatar_url;

      // Upload de avatar se houver arquivo selecionado
      if (avatarFile && user) {
        setUploadingAvatar(true);
        const uploadedUrl = await uploadAvatar(user.id, avatarFile);
        if (uploadedUrl) {
          avatarUrl = uploadedUrl;
        }
        setUploadingAvatar(false);
      }

      await updateProfile({ ...formData, avatar_url: avatarUrl });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erro ao atualizar perfil');
    } finally {
      setLoading(false);
      setUploadingAvatar(false);
    }
  };

  const handleAvatarSelect = (file: File) => {
    setAvatarFile(file);
    // Mostrar preview da imagem
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setFormData({ ...formData, avatar_url: e.target.result as string });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAvatarSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleAvatarSelect(e.target.files[0]);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setFormData({ ...formData, avatar_url: profile?.avatar_url || '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Avatar Preview */}
      <div className="text-center mb-4">
        {formData.avatar_url ? (
          <>
            <img
              src={formData.avatar_url}
              alt="Avatar preview"
              className="w-32 h-32 rounded-full object-cover mx-auto mb-2"
            />
            <p className="text-sm text-gray-600 dark:text-gray-400">Pré-visualização do avatar</p>
          </>
        ) : (
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-5xl font-bold mx-auto">
            {profile?.display_name?.[0]?.toUpperCase() || '?'}
          </div>
        )}
      </div>

      {/* Avatar Section */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Avatar
        </label>

        {/* Preview */}
        <div className="text-center mb-3">
          {formData.avatar_url ? (
            <div className="flex flex-col items-center gap-3">
              <img
                src={formData.avatar_url}
                alt="Avatar preview"
                className="w-32 h-32 rounded-full object-cover border-2 border-violet-200 dark:border-violet-800"
              />
              {avatarFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleRemoveAvatar();
                  }}
                  className="text-sm hover:underline flex items-center gap-1"
                  style={{ color: '#EC4899' }}
                >
                  <X className="w-4 h-4" />
                  Remover imagem
                </button>
              )}
            </div>
          ) : (
            <div className="w-32 h-32 rounded-full bg-pink-500 flex items-center justify-center text-white dark:text-white text-5xl font-bold mx-auto">
              {profile?.display_name?.[0]?.toUpperCase() || '?'}
            </div>
          )}
        </div>

        {/* Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            dragActive
              ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-violet-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
            onChange={handleFileChange}
          />
          <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-semibold text-violet-600 dark:text-violet-400">
              Clique para selecionar
            </span>{' '}
            ou arraste uma imagem aqui
          </p>
          <p className="text-xs text-gray-500 mt-1">JPG, PNG, GIF ou WEBP - Máx. 5MB</p>
        </div>

      </div>

      <Textarea
        label="Bio"
        placeholder="Conte um pouco sobre você e seu senso de humor..."
        value={formData.bio}
        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
        rows={3}
        className="bg-[#020617] border-[#7C3AED] text-white placeholder:text-gray-400 focus:ring-0 focus:border-[#7C3AED]"
        style={{ backgroundColor: '#020617', borderColor: '#7C3AED', color: '#ffffff' }}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Estilo de humor favorito
        </label>
        <select
          value={formData.favorite_humor_style}
          onChange={(e) =>
            setFormData({ ...formData, favorite_humor_style: e.target.value })
          }
          className="w-full px-3 py-2 border rounded-lg bg-[#020617] border-[#7C3AED] text-white placeholder:text-gray-400 focus:outline-none focus:ring-0 focus:border-[#7C3AED]"
        >
          <option value="">Selecione...</option>
          {humorStyles.map((style) => (
            <option key={style} value={style}>
              {style}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1" disabled={loading || uploadingAvatar}>
          {uploadingAvatar ? 'Fazendo upload...' : loading ? 'Salvando...' : 'Salvar alterações'}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </form>
  );
};
