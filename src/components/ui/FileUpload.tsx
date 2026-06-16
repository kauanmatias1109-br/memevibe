import React, { useState, useRef } from 'react';
import { Upload, X, Image, Film } from 'lucide-react';
import { cn } from '../../utils/cn';
import { formatFileSize } from '../../lib/storage';

interface FileUploadProps {
  accept?: string;
  maxSize?: number; // em MB
  onFileSelect: (file: File) => void;
  onFileRemove?: () => void;
  type?: 'image' | 'video';
  preview?: string;
  label?: string;
  error?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept = 'image/*',
  maxSize = 5,
  onFileSelect,
  onFileRemove,
  type = 'image',
  preview,
  label,
  error,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    // Validar tamanho
    const maxSizeBytes = maxSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      alert(`Arquivo muito grande. Máximo: ${maxSize}MB`);
      return;
    }

    setSelectedFile(file);
    onFileSelect(file);
  };

  const handleRemove = () => {
    setSelectedFile(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onFileRemove?.();
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}

      <div
        className={cn(
          'relative border-2 border-dashed rounded-lg transition-colors cursor-pointer',
          dragActive
            ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-violet-400 dark:hover:border-violet-500',
          error && 'border-red-500',
          (selectedFile || preview) && 'border-solid'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          onChange={handleChange}
        />

        {selectedFile || preview ? (
          <div className="relative p-4">
            {/* Preview */}
            {type === 'image' && (
              <div className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                <img
                  src={selectedFile ? URL.createObjectURL(selectedFile) : preview || ''}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {type === 'video' && selectedFile && (
              <div className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                <video
                  src={URL.createObjectURL(selectedFile)}
                  className="w-full h-full object-cover"
                  controls
                />
              </div>
            )}

            {/* File Info */}
            {selectedFile && (
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  {type === 'image' ? (
                    <Image className="w-4 h-4" />
                  ) : (
                    <Film className="w-4 h-4" />
                  )}
                  <span className="truncate">{selectedFile.name}</span>
                  <span>({formatFileSize(selectedFile.size)})</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleRemove();
                  }}
                  className="p-1 hover:bg-pink-50 dark:hover:bg-pink-900/20 rounded transition-colors"
                >
                  <X className="w-4 h-4" style={{ color: '#EC4899' }} />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              <span className="font-semibold text-violet-600 dark:text-violet-400">
                Clique para selecionar
              </span>{' '}
              ou arraste o arquivo aqui
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Máximo: {maxSize}MB
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
};
