# MemeVibe - Rede Social de Vídeos de Humor

Uma plataforma moderna e vibrante para compartilhar vídeos curtos de humor, memes e conteúdo divertido.

## 🎭 Sobre o Projeto

MemeVibe é uma rede social dedicada exclusivamente ao compartilhamento de vídeos curtos com foco em memes, reações e conteúdos humorísticos. A plataforma permite que usuários:

- 📹 Publiquem vídeos através de upload ou URLs externas
- ❤️ Curtam e comentem em vídeos
- 💬 Conversem através de chat direto
- 👤 Personalizem seus perfis
- 🎨 Categorizem conteúdo por tipo de humor

## 🚀 Tecnologias

- **Frontend**: React + Vite + TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (Auth, Database, Storage)
- **UI Components**: Custom components (Shadcn/ui style)
- **Icons**: Lucide React
- **Date Formatting**: date-fns

## 🎨 Paleta de Cores

- **Roxo Vibrante**: #7C3AED (Cor primária)
- **Rosa Intenso**: #EC4899 (Destaques)
- **Amarelo Brilhante**: #FACC15 (Chamadas de ação)
- **Preto Profundo**: #020617 (Base escura)
- **Branco Puro**: #FFFFFF (Base clara)

## 📦 Instalação

1. Clone o repositório
2. Instale as dependências:
   \`\`\`bash
   npm install
   \`\`\`

3. Configure as variáveis de ambiente:
   - Copie \`.env.example\` para \`.env\`
   - Adicione suas credenciais do Supabase

4. Execute o projeto:
   \`\`\`bash
   npm run dev
   \`\`\`

## 🗄️ Configuração do Supabase

### 1. Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Crie um novo projeto
3. Copie a URL e a chave anônima para o arquivo \`.env\`

### 2. Criar Tabelas

Execute os seguintes comandos SQL no editor SQL do Supabase:

\`\`\`sql
-- Tabela de perfis
CREATE TABLE profiles (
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
CREATE TABLE videos (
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
CREATE TABLE likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, video_id)
);

-- Tabela de comentários
CREATE TABLE comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de follows
CREATE TABLE follows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);

-- Tabela de mensagens
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_videos_user_id ON videos(user_id);
CREATE INDEX idx_videos_created_at ON videos(created_at DESC);
CREATE INDEX idx_likes_video_id ON likes(video_id);
CREATE INDEX idx_comments_video_id ON comments(video_id);
CREATE INDEX idx_follows_follower ON follows(follower_id);
CREATE INDEX idx_follows_following ON follows(following_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
\`\`\`

### 3. Configurar Políticas de Segurança (RLS)

\`\`\`sql
-- Habilitar RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Perfis públicos visíveis" ON profiles FOR SELECT USING (true);
CREATE POLICY "Usuários podem atualizar próprio perfil" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Políticas para videos
CREATE POLICY "Vídeos públicos visíveis" ON videos FOR SELECT USING (status = 'published');
CREATE POLICY "Usuários podem criar vídeos" ON videos FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem atualizar próprios vídeos" ON videos FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Usuários podem deletar próprios vídeos" ON videos FOR DELETE USING (auth.uid() = user_id);

-- Políticas para likes
CREATE POLICY "Likes visíveis" ON likes FOR SELECT USING (true);
CREATE POLICY "Usuários podem curtir" ON likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem descurtir" ON likes FOR DELETE USING (auth.uid() = user_id);

-- Políticas para comments
CREATE POLICY "Comentários visíveis" ON comments FOR SELECT USING (true);
CREATE POLICY "Usuários podem comentar" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuários podem deletar próprios comentários" ON comments FOR DELETE USING (auth.uid() = user_id);

-- Políticas para follows
CREATE POLICY "Follows visíveis" ON follows FOR SELECT USING (true);
CREATE POLICY "Usuários podem seguir" ON follows FOR INSERT WITH CHECK (auth.uid() = follower_id);
CREATE POLICY "Usuários podem deixar de seguir" ON follows FOR DELETE USING (auth.uid() = follower_id);

-- Políticas para messages
CREATE POLICY "Usuários veem próprias mensagens" ON messages FOR SELECT 
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Usuários podem enviar mensagens" ON messages FOR INSERT 
  WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Usuários podem atualizar mensagens recebidas" ON messages FOR UPDATE 
  USING (auth.uid() = receiver_id);
\`\`\`

### 4. Configurar Storage Buckets

O script SQL já cria os buckets automaticamente, mas você pode verificar:

1. Acesse **Storage** no menu lateral do Supabase
2. Verifique se os buckets foram criados:
   - `avatars` (5MB, imagens)
   - `videos` (100MB, vídeos)
   - `thumbnails` (2MB, imagens)

**Estrutura de arquivos:**
```
avatars/{user_id}/avatar.jpg
videos/{user_id}/{video_id}.mp4
thumbnails/{user_id}/{video_id}.jpg
```

### 5. Criar Triggers para Atualizar Contadores

\`\`\`sql
-- Função para atualizar likes_count
CREATE OR REPLACE FUNCTION update_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE videos SET likes_count = likes_count + 1 WHERE id = NEW.video_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE videos SET likes_count = likes_count - 1 WHERE id = OLD.video_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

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
    UPDATE videos SET comments_count = comments_count - 1 WHERE id = OLD.video_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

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

CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER videos_updated_at
BEFORE UPDATE ON videos
FOR EACH ROW EXECUTE FUNCTION update_updated_at();
\`\`\`

## 📱 Funcionalidades

### ✅ Autenticação
- Registro de novos usuários
- Login seguro
- Recuperação de senha
- Gestão de sessões

### ✅ Perfil de Usuário
- Edição de perfil (nome, bio, avatar, estilo de humor)
- Visualização de estatísticas (posts, seguidores, seguindo)
- Galeria de vídeos publicados

### ✅ Vídeos (CRUD Completo)
- Criar vídeos (upload URL ou link externo)
- Editar próprios vídeos
- Deletar próprios vídeos
- Visualizar feed de vídeos

### ✅ Interações Sociais
- Curtir vídeos
- Comentar em vídeos
- Seguir/deixar de seguir usuários
- Chat direto entre usuários

### ✅ Interface
- Modo claro e escuro
- Design responsivo (mobile-first)
- Animações suaves
- Componentes reutilizáveis

## 📚 Documentação Adicional

- 📖 **[QUICKSTART.md](QUICKSTART.md)** - Guia rápido de 5 minutos
- 🎯 **[FEATURES.md](FEATURES.md)** - Funcionalidades detalhadas
- 📦 **[STORAGE.md](STORAGE.md)** - Guia completo de Storage e uploads
- 🔧 **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Solução de problemas
- 🤝 **[CONTRIBUTING.md](CONTRIBUTING.md)** - Guia de contribuição
- 📊 **[SAMPLE_DATA.md](SAMPLE_DATA.md)** - Dados de exemplo para testes
- 📝 **[CHANGELOG.md](CHANGELOG.md)** - Histórico de versões

## 🎯 Próximos Passos

- [x] Upload direto de vídeos para Supabase Storage ✅
- [ ] Notificações em tempo real
- [ ] Sistema de busca e filtros
- [ ] Hashtags e trending topics
- [ ] Compartilhamento para redes sociais
- [ ] Stories temporários
- [ ] Playlists de vídeos

## 📄 Licença

MIT License - sinta-se livre para usar este projeto!

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

---

Feito com ❤️ e muito humor 🎭
