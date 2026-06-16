-- =====================================================
-- MemeVibe - Complete Supabase Database Setup
-- =====================================================
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- =====================================================
-- 1. CRIAR TABELAS
-- =====================================================

-- Tabela de perfis
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  favorite_humor_style TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de vídeos
CREATE TABLE IF NOT EXISTS videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published',
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de curtidas
CREATE TABLE IF NOT EXISTS likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, video_id)
);

-- Tabela de comentários
CREATE TABLE IF NOT EXISTS comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de follows
CREATE TABLE IF NOT EXISTS follows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

-- Tabela de mensagens
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CHECK (sender_id != receiver_id)
);

-- =====================================================
-- 2. CRIAR ÍNDICES PARA PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_videos_user_id ON videos(user_id);
CREATE INDEX IF NOT EXISTS idx_videos_created_at ON videos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_videos_status ON videos(status);
CREATE INDEX IF NOT EXISTS idx_likes_video_id ON likes(video_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_video_id ON comments(video_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(receiver_id, read);

-- =====================================================
-- 3. HABILITAR ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 4. CRIAR POLÍTICAS DE SEGURANÇA
-- =====================================================

-- Políticas para PROFILES
DROP POLICY IF EXISTS "Perfis públicos visíveis" ON profiles;
CREATE POLICY "Perfis públicos visíveis" 
  ON profiles FOR SELECT 
  USING (true);

DROP POLICY IF EXISTS "Usuários podem atualizar próprio perfil" ON profiles;
CREATE POLICY "Usuários podem atualizar próprio perfil" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Usuários podem inserir próprio perfil" ON profiles;
CREATE POLICY "Usuários podem inserir próprio perfil" 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Políticas para VIDEOS
DROP POLICY IF EXISTS "Vídeos públicos visíveis" ON videos;
CREATE POLICY "Vídeos públicos visíveis" 
  ON videos FOR SELECT 
  USING (status = 'published' OR user_id = auth.uid());

DROP POLICY IF EXISTS "Usuários podem criar vídeos" ON videos;
CREATE POLICY "Usuários podem criar vídeos" 
  ON videos FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem atualizar próprios vídeos" ON videos;
CREATE POLICY "Usuários podem atualizar próprios vídeos" 
  ON videos FOR UPDATE 
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem deletar próprios vídeos" ON videos;
CREATE POLICY "Usuários podem deletar próprios vídeos" 
  ON videos FOR DELETE 
  USING (auth.uid() = user_id);

-- Políticas para LIKES
DROP POLICY IF EXISTS "Likes visíveis" ON likes;
CREATE POLICY "Likes visíveis" 
  ON likes FOR SELECT 
  USING (true);

DROP POLICY IF EXISTS "Usuários podem curtir" ON likes;
CREATE POLICY "Usuários podem curtir" 
  ON likes FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem descurtir" ON likes;
CREATE POLICY "Usuários podem descurtir" 
  ON likes FOR DELETE 
  USING (auth.uid() = user_id);

-- Políticas para COMMENTS
DROP POLICY IF EXISTS "Comentários visíveis" ON comments;
CREATE POLICY "Comentários visíveis" 
  ON comments FOR SELECT 
  USING (true);

DROP POLICY IF EXISTS "Usuários podem comentar" ON comments;
CREATE POLICY "Usuários podem comentar" 
  ON comments FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem deletar próprios comentários" ON comments;
CREATE POLICY "Usuários podem deletar próprios comentários" 
  ON comments FOR DELETE 
  USING (auth.uid() = user_id);

-- Políticas para FOLLOWS
DROP POLICY IF EXISTS "Follows visíveis" ON follows;
CREATE POLICY "Follows visíveis" 
  ON follows FOR SELECT 
  USING (true);

DROP POLICY IF EXISTS "Usuários podem seguir" ON follows;
CREATE POLICY "Usuários podem seguir" 
  ON follows FOR INSERT 
  WITH CHECK (auth.uid() = follower_id);

DROP POLICY IF EXISTS "Usuários podem deixar de seguir" ON follows;
CREATE POLICY "Usuários podem deixar de seguir" 
  ON follows FOR DELETE 
  USING (auth.uid() = follower_id);

-- Políticas para MESSAGES
DROP POLICY IF EXISTS "Usuários veem próprias mensagens" ON messages;
CREATE POLICY "Usuários veem próprias mensagens" 
  ON messages FOR SELECT 
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

DROP POLICY IF EXISTS "Usuários podem enviar mensagens" ON messages;
CREATE POLICY "Usuários podem enviar mensagens" 
  ON messages FOR INSERT 
  WITH CHECK (auth.uid() = sender_id);

DROP POLICY IF EXISTS "Usuários podem atualizar mensagens recebidas" ON messages;
CREATE POLICY "Usuários podem atualizar mensagens recebidas" 
  ON messages FOR UPDATE 
  USING (auth.uid() = receiver_id);

-- =====================================================
-- 5. CRIAR FUNÇÕES E TRIGGERS
-- =====================================================

-- Função para atualizar likes_count
CREATE OR REPLACE FUNCTION update_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE videos SET likes_count = likes_count + 1 WHERE id = NEW.video_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE videos SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = OLD.video_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS likes_count_trigger ON likes;
CREATE TRIGGER likes_count_trigger
AFTER INSERT OR DELETE ON likes
FOR EACH ROW EXECUTE FUNCTION update_likes_count();

-- Função para atualizar comments_count
CREATE OR REPLACE FUNCTION update_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE videos SET comments_count = comments_count + 1 WHERE id = NEW.video_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE videos SET comments_count = GREATEST(comments_count - 1, 0) WHERE id = OLD.video_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS comments_count_trigger ON comments;
CREATE TRIGGER comments_count_trigger
AFTER INSERT OR DELETE ON comments
FOR EACH ROW EXECUTE FUNCTION update_comments_count();

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS videos_updated_at ON videos;
CREATE TRIGGER videos_updated_at
BEFORE UPDATE ON videos
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================
-- 6. INSERIR DADOS DE EXEMPLO (OPCIONAL)
-- =====================================================

-- Nota: Dados de exemplo só podem ser inseridos após criar usuários
-- através do sistema de autenticação do Supabase

-- =====================================================
-- 7. CONFIGURAR STORAGE BUCKETS
-- =====================================================

-- Criar bucket para avatares
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Criar bucket para vídeos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'videos',
  'videos',
  true,
  104857600, -- 100MB
  ARRAY['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']
)
ON CONFLICT (id) DO NOTHING;

-- Criar bucket para thumbnails
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'thumbnails',
  'thumbnails',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 8. POLÍTICAS DE STORAGE
-- =====================================================

-- Políticas para AVATARS
-- Permitir visualização pública
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

-- Permitir upload de avatares (usuários autenticados)
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Permitir atualização do próprio avatar
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Permitir deleção do próprio avatar
DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Políticas para VIDEOS
-- Permitir visualização pública
DROP POLICY IF EXISTS "Video files are publicly accessible" ON storage.objects;
CREATE POLICY "Video files are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'videos');

-- Permitir upload de vídeos (usuários autenticados)
DROP POLICY IF EXISTS "Users can upload their own videos" ON storage.objects;
CREATE POLICY "Users can upload their own videos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'videos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Permitir atualização dos próprios vídeos
DROP POLICY IF EXISTS "Users can update their own videos" ON storage.objects;
CREATE POLICY "Users can update their own videos"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'videos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Permitir deleção dos próprios vídeos
DROP POLICY IF EXISTS "Users can delete their own videos" ON storage.objects;
CREATE POLICY "Users can delete their own videos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'videos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Políticas para THUMBNAILS
-- Permitir visualização pública
DROP POLICY IF EXISTS "Thumbnail images are publicly accessible" ON storage.objects;
CREATE POLICY "Thumbnail images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'thumbnails');

-- Permitir upload de thumbnails (usuários autenticados)
DROP POLICY IF EXISTS "Users can upload their own thumbnails" ON storage.objects;
CREATE POLICY "Users can upload their own thumbnails"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'thumbnails' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Permitir atualização das próprias thumbnails
DROP POLICY IF EXISTS "Users can update their own thumbnails" ON storage.objects;
CREATE POLICY "Users can update their own thumbnails"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'thumbnails' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Permitir deleção das próprias thumbnails
DROP POLICY IF EXISTS "Users can delete their own thumbnails" ON storage.objects;
CREATE POLICY "Users can delete their own thumbnails"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'thumbnails' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- =====================================================
-- SETUP COMPLETO!
-- =====================================================
-- Próximos passos:
-- 1. Configure o Email Auth no Supabase (Settings > Authentication)
-- 2. Copie a URL e Anon Key do projeto para o arquivo .env
-- 3. Execute npm run dev e crie sua primeira conta!
--
-- Buckets de Storage criados:
-- - avatars (5MB, imagens)
-- - videos (100MB, vídeos)
-- - thumbnails (2MB, imagens)
--
-- Estrutura de arquivos no Storage:
-- - avatars/{user_id}/avatar.jpg
-- - videos/{user_id}/{video_id}.mp4
-- - thumbnails/{user_id}/{video_id}.jpg
-- =====================================================
