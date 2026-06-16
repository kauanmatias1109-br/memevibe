# 📦 Guia de Storage - MemeVibe

Documentação completa sobre o sistema de armazenamento de arquivos usando Supabase Storage.

## 📁 Estrutura de Buckets

O MemeVibe usa 3 buckets principais:

### 1. `avatars` (Avatares de Usuários)
- **Limite de tamanho**: 5MB por arquivo
- **Tipos aceitos**: JPEG, JPG, PNG, GIF, WEBP
- **Visibilidade**: Público
- **Estrutura**: `avatars/{user_id}/avatar.{ext}`

### 2. `videos` (Vídeos)
- **Limite de tamanho**: 100MB por arquivo
- **Tipos aceitos**: MP4, WEBM, OGG, QuickTime
- **Visibilidade**: Público
- **Estrutura**: `videos/{user_id}/{video_id}.{ext}`

### 3. `thumbnails` (Miniaturas de Vídeos)
- **Limite de tamanho**: 2MB por arquivo
- **Tipos aceitos**: JPEG, JPG, PNG, WEBP
- **Visibilidade**: Público
- **Estrutura**: `thumbnails/{user_id}/{video_id}.{ext}`

## 🔐 Políticas de Segurança (RLS)

### Avatares
```sql
-- ✅ Todos podem visualizar
-- ✅ Usuários podem fazer upload do próprio avatar
-- ✅ Usuários podem atualizar o próprio avatar
-- ✅ Usuários podem deletar o próprio avatar
-- ❌ Usuários NÃO podem modificar avatares de outros
```

### Vídeos
```sql
-- ✅ Todos podem visualizar vídeos públicos
-- ✅ Usuários podem fazer upload dos próprios vídeos
-- ✅ Usuários podem atualizar os próprios vídeos
-- ✅ Usuários podem deletar os próprios vídeos
-- ❌ Usuários NÃO podem modificar vídeos de outros
```

### Thumbnails
```sql
-- ✅ Todos podem visualizar
-- ✅ Usuários podem fazer upload das próprias thumbnails
-- ✅ Usuários podem atualizar as próprias thumbnails
-- ✅ Usuários podem deletar as próprias thumbnails
-- ❌ Usuários NÃO podem modificar thumbnails de outros
```

## 🛠️ Funções Utilitárias

### Upload de Avatar
```typescript
import { uploadAvatar } from './lib/storage';

const handleUpload = async (file: File) => {
  const userId = user.id;
  const avatarUrl = await uploadAvatar(userId, file);
  
  if (avatarUrl) {
    // Atualizar perfil com nova URL
    await updateProfile({ avatar_url: avatarUrl });
  }
};
```

### Upload de Vídeo
```typescript
import { uploadVideo } from './lib/storage';

const handleVideoUpload = async (file: File, videoId: string) => {
  const userId = user.id;
  const videoUrl = await uploadVideo(userId, videoId, file);
  
  if (videoUrl) {
    // Usar URL no banco de dados
    return videoUrl;
  }
};
```

### Upload de Thumbnail
```typescript
import { uploadThumbnail } from './lib/storage';

const handleThumbnailUpload = async (file: File, videoId: string) => {
  const userId = user.id;
  const thumbnailUrl = await uploadThumbnail(userId, videoId, file);
  
  if (thumbnailUrl) {
    // Usar URL no banco de dados
    return thumbnailUrl;
  }
};
```

### Deletar Arquivos
```typescript
import { deleteVideo, deleteThumbnail, deleteAvatar } from './lib/storage';

// Deletar vídeo
await deleteVideo(userId, videoId, videoUrl);

// Deletar thumbnail
await deleteThumbnail(userId, videoId, thumbnailUrl);

// Deletar avatar
await deleteAvatar(userId);
```

## 📊 Validação de Arquivos

### Validar Imagem
```typescript
import { validateImageFile } from './lib/storage';

const result = validateImageFile(file, 5); // 5MB max

if (result !== true) {
  console.error(result); // Mensagem de erro
} else {
  // Arquivo válido
}
```

### Validar Vídeo
```typescript
import { validateVideoFile } from './lib/storage';

const result = validateVideoFile(file, 100); // 100MB max

if (result !== true) {
  console.error(result); // Mensagem de erro
} else {
  // Arquivo válido
}
```

### Formatar Tamanho
```typescript
import { formatFileSize } from './lib/storage';

formatFileSize(1024);        // "1 KB"
formatFileSize(1048576);     // "1 MB"
formatFileSize(1073741824);  // "1 GB"
```

## 🎨 Componente FileUpload

Componente React reutilizável para upload de arquivos com drag & drop:

```tsx
import { FileUpload } from './components/ui/FileUpload';

<FileUpload
  label="Upload de Vídeo"
  accept="video/mp4,video/webm"
  maxSize={100}
  type="video"
  onFileSelect={(file) => handleFile(file)}
  onFileRemove={() => handleRemove()}
/>
```

### Props

| Prop | Tipo | Padrão | Descrição |
|------|------|--------|-----------|
| `accept` | string | `'image/*'` | Tipos MIME aceitos |
| `maxSize` | number | `5` | Tamanho máximo em MB |
| `onFileSelect` | function | - | Callback quando arquivo é selecionado |
| `onFileRemove` | function | - | Callback quando arquivo é removido |
| `type` | `'image' \| 'video'` | `'image'` | Tipo de arquivo |
| `preview` | string | - | URL de preview |
| `label` | string | - | Label do campo |
| `error` | string | - | Mensagem de erro |

### Recursos

- ✅ Drag & drop
- ✅ Preview de imagem/vídeo
- ✅ Validação de tamanho
- ✅ Validação de tipo
- ✅ Informações do arquivo
- ✅ Botão de remover
- ✅ Feedback visual

## 🔄 Fluxo de Upload Completo

### 1. Upload de Avatar

```typescript
// 1. Usuário seleciona arquivo
const handleAvatarSelect = (file: File) => {
  setAvatarFile(file);
};

// 2. Ao submeter formulário
const handleSubmit = async () => {
  if (avatarFile) {
    // 3. Upload para Storage
    const avatarUrl = await uploadAvatar(user.id, avatarFile);
    
    if (avatarUrl) {
      // 4. Atualizar perfil no banco
      await updateProfile({ avatar_url: avatarUrl });
      
      // 5. Sucesso!
      console.log('Avatar atualizado!');
    }
  }
};
```

### 2. Upload de Vídeo Completo

```typescript
const handleVideoSubmit = async (data: VideoFormData) => {
  // 1. Criar registro no banco (para obter ID)
  const { data: video, error } = await supabase
    .from('videos')
    .insert({
      user_id: user.id,
      title: data.title,
      // ... outros campos
    })
    .select()
    .single();

  if (error || !video) return;

  // 2. Upload de vídeo (se houver arquivo)
  let videoUrl = data.video_url;
  if (videoFile) {
    const uploadedUrl = await uploadVideo(user.id, video.id, videoFile);
    if (uploadedUrl) {
      videoUrl = uploadedUrl;
    }
  }

  // 3. Upload de thumbnail (se houver arquivo)
  let thumbnailUrl = data.thumbnail_url;
  if (thumbnailFile) {
    const uploadedThumb = await uploadThumbnail(user.id, video.id, thumbnailFile);
    if (uploadedThumb) {
      thumbnailUrl = uploadedThumb;
    }
  }

  // 4. Atualizar registro com URLs
  await supabase
    .from('videos')
    .update({
      video_url: videoUrl,
      thumbnail_url: thumbnailUrl,
    })
    .eq('id', video.id);
};
```

## ⚠️ Limitações e Considerações

### Limites do Supabase (Plano Gratuito)

- **Storage total**: 1GB
- **Bandwidth**: 2GB/mês
- **Tamanho por arquivo**: 50MB (pode ser aumentado)

### Recomendações

1. **Compressão de Vídeos**
   - Use H.264 para melhor compatibilidade
   - Compresse vídeos antes do upload
   - Resolução recomendada: 720p ou 1080p

2. **Otimização de Imagens**
   - Redimensione avatares para 200x200px
   - Redimensione thumbnails para 640x360px
   - Use WEBP para melhor compressão

3. **Performance**
   - Gere thumbnails automaticamente (backend)
   - Use CDN do Supabase para melhor performance
   - Implemente lazy loading de vídeos

4. **Segurança**
   - Sempre valide arquivos no backend
   - Escaneie uploads para malware (produção)
   - Implemente rate limiting

## 🎯 Próximos Passos

### Melhorias Futuras

- [ ] **Geração automática de thumbnails**
  - Use FFmpeg ou serviço cloud
  - Extraia primeiro frame do vídeo

- [ ] **Compressão de vídeos**
  - Processe vídeos após upload
  - Gere múltiplas resoluções (360p, 720p, 1080p)

- [ ] **Vídeo adaptativo**
  - Implemente HLS/DASH
  - Streaming adaptativo por bandwidth

- [ ] **Cache e CDN**
  - Configure cache headers
  - Use CDN global

- [ ] **Backup automático**
  - Implemente backup periódico
  - Múltiplas regiões de storage

## 📈 Monitoramento

### Verificar Uso do Storage

1. Acesse **Storage** no Supabase
2. Veja métricas por bucket:
   - Espaço usado
   - Número de arquivos
   - Bandwidth usado

### Limpeza de Arquivos Órfãos

```sql
-- Encontrar avatares sem usuário correspondente
SELECT o.name 
FROM storage.objects o
WHERE o.bucket_id = 'avatars'
  AND NOT EXISTS (
    SELECT 1 FROM profiles p 
    WHERE p.avatar_url LIKE '%' || o.name
  );

-- Encontrar vídeos sem registro no banco
SELECT o.name 
FROM storage.objects o
WHERE o.bucket_id = 'videos'
  AND NOT EXISTS (
    SELECT 1 FROM videos v 
    WHERE v.video_url LIKE '%' || o.name
  );
```

## 🆘 Troubleshooting

### Erro: "File size exceeds limit"
- Verifique o limite do bucket
- Comprima o arquivo antes do upload
- Aumente o limite (Settings → Storage)

### Erro: "Invalid file type"
- Verifique os tipos MIME aceitos
- Use conversores de formato se necessário

### Erro: "Upload failed"
- Verifique conexão com internet
- Verifique credenciais do Supabase
- Verifique políticas RLS

### Vídeos não carregam
- Verifique se a URL está correta
- Teste acesso direto à URL
- Verifique CORS se em produção

---

**Storage configurado! Pronto para uploads! 📦✨**
