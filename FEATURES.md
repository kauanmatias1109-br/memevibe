# 🎭 MemeVibe - Documentação de Funcionalidades

## 📋 Visão Geral

MemeVibe é uma rede social completa focada em vídeos curtos de humor, com todas as funcionalidades essenciais de uma plataforma moderna.

## 🎯 Funcionalidades Principais

### 1. Sistema de Autenticação 🔐

#### Registro de Usuário
- Formulário com campos: username, nome de exibição, email e senha
- Validação de dados em tempo real
- Criação automática de perfil após registro
- Feedback visual de erros

#### Login
- Autenticação segura via Supabase Auth
- Sessão persistente
- Recuperação automática de sessão ao recarregar página
- Mensagens de erro claras

#### Gerenciamento de Sessão
- Logout seguro
- Proteção de rotas (redirecionamento automático)
- Estado de autenticação global via Context API

### 2. Perfil de Usuário 👤

#### Visualização de Perfil
- Avatar personalizado (ou gradiente colorido como fallback)
- Nome de exibição e @username
- Biografia pessoal
- Estilo de humor favorito
- Data de cadastro
- Estatísticas:
  - Número de posts publicados
  - Contagem de seguidores
  - Contagem de seguindo
- Galeria de vídeos em grid responsivo

#### Edição de Perfil
- Atualizar nome de exibição
- Editar biografia
- Adicionar URL de avatar
- Selecionar estilo de humor favorito entre:
  - Sarcástico
  - Nonsense
  - Dark Humor
  - Wholesome
  - Irônico
  - Absurdo
  - Satírico
  - Slapstick

### 3. Sistema de Vídeos (CRUD Completo) 📹

#### Criar Vídeo
- Título obrigatório
- Descrição opcional
- URL do vídeo (suporta YouTube e links diretos)
- URL de thumbnail (opcional)
- Seleção de categoria:
  - Memes
  - Reações
  - Comédia
  - Paródias
  - Fails
  - Animais
  - Gaming
  - Random
- Status de publicação:
  - Publicado (visível no feed)
  - Rascunho (apenas visível para o autor)
  - Arquivado (oculto)

#### Visualizar Vídeos
- Feed cronológico de vídeos publicados
- Player de vídeo embutido (YouTube embed ou player nativo)
- Preview com thumbnail clicável
- Informações do autor
- Timestamp relativo (ex: "há 2 horas")
- Categoria visual com badge
- Contadores de curtidas e comentários

#### Editar Vídeo
- Somente o autor pode editar
- Modal com formulário pré-preenchido
- Todos os campos editáveis
- Atualização em tempo real

#### Deletar Vídeo
- Somente o autor pode deletar
- Confirmação antes de excluir
- Remoção cascata de curtidas e comentários

### 4. Interações Sociais ❤️

#### Sistema de Curtidas
- Toggle de curtida com um clique
- Contador em tempo real
- Estado visual (coração preenchido quando curtido)
- Animação suave de transição
- Persistência de estado

#### Sistema de Comentários 💬
- Modal dedicado para comentários
- Listagem em ordem cronológica reversa
- Autor visível com avatar
- Timestamp relativo
- Textarea expansível para novo comentário
- Botão de envio com ícone
- Usuários podem deletar apenas próprios comentários
- Contador atualizado automaticamente

#### Sistema de Seguir/Followers
- Botão de seguir/deixar de seguir
- Estado visual diferenciado
- Contadores atualizados em tempo real
- Prevenção de auto-follow
- Listagem de quem você segue
- Listagem de seus seguidores

### 5. Chat Direto 💌

#### Lista de Conversas
- Visualização de todas as conversas ativas
- Avatar do usuário
- Nome e username
- Preview da última mensagem
- Timestamp da última mensagem
- Badge de mensagens não lidas
- Ordenação por mensagem mais recente
- Estado selecionado visualmente destacado

#### Janela de Chat
- Header com informações do destinatário
- Histórico completo de mensagens
- Scroll automático para mensagens novas
- Bolhas de mensagem diferenciadas (enviadas/recebidas)
- Cores diferentes para mensagens próprias e recebidas
- Timestamp em cada mensagem
- Input para nova mensagem
- Botão de envio
- Marcação automática como lida
- Atualização em tempo real via Supabase Realtime

#### Funcionalidades do Chat
- Conversas 1-para-1
- Histórico persistente
- Status de leitura
- Notificação visual de novas mensagens
- Responsivo (mobile e desktop)
- Navegação por conversas

### 6. Interface e UX 🎨

#### Design System
- Paleta de cores vibrante e moderna:
  - Roxo (#7C3AED) - Primário
  - Rosa (#EC4899) - Secundário
  - Amarelo (#FACC15) - Destaque
  - Escala de cinza para neutrals
- Componentes reutilizáveis estilo Shadcn/ui:
  - Button (5 variantes, 3 tamanhos)
  - Input (com label e validação)
  - Textarea
  - Card (com Header, Body, Footer)
  - Modal (4 tamanhos, backdrop blur)

#### Modo Escuro/Claro
- Toggle entre modos claro e escuro
- Ícone sol/lua no navbar
- Persistência da preferência no localStorage
- Transição suave entre modos
- Todas as cores adaptadas para ambos os modos
- Contraste otimizado para acessibilidade

#### Responsividade
- Mobile-first approach
- Breakpoints:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px
- Navegação adaptativa:
  - Mobile: Bottom navigation bar
  - Desktop: Top navbar
- Grid responsivo para galeria de vídeos
- Chat com layout adaptável
- Modais com tamanhos responsivos

#### Navegação
- Navbar fixo no topo
- 4 seções principais:
  - 🏠 Feed (timeline de vídeos)
  - ➕ Criar (formulário de novo vídeo)
  - 💬 Chat (mensagens diretas)
  - 👤 Perfil (perfil do usuário logado)
- Bottom bar mobile com ícones
- Indicador visual de página ativa
- Transições suaves entre páginas

#### Animações e Feedback
- Transições de cores em hover
- Animações de fade-in
- Loading states
- Skeleton screens
- Feedback visual de ações (sucesso/erro)
- Smooth scroll
- Micro-interações

### 7. Performance e Otimização ⚡

#### Otimizações Implementadas
- Lazy loading de componentes
- Índices no banco de dados
- Queries otimizadas (select específico)
- Debounce em inputs de busca
- Paginação preparada (estrutura)
- Cache de dados do usuário
- Realtime apenas onde necessário

#### SEO e Acessibilidade
- Título semântico da página
- Estrutura HTML semântica
- Alt text em imagens (quando aplicável)
- Labels em formulários
- Keyboard navigation
- Focus states visíveis
- Contraste de cores WCAG AA

## 🔧 Tecnologias e Arquitetura

### Frontend Stack
- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool e dev server
- **Tailwind CSS 4** - Utility-first CSS
- **Lucide React** - Ícones
- **date-fns** - Formatação de datas

### Backend e Infraestrutura
- **Supabase**:
  - Auth - Autenticação JWT
  - Database - PostgreSQL
  - Realtime - WebSockets
  - Row Level Security - Segurança

### Arquitetura de Componentes
```
src/
├── components/
│   ├── ui/ (componentes base reutilizáveis)
│   ├── auth/ (login, registro)
│   ├── video/ (card, form, comments)
│   ├── profile/ (view, edit)
│   ├── chat/ (list, view)
│   └── layout/ (navbar)
├── pages/ (componentes de página)
├── contexts/ (state management)
├── lib/ (configurações e utilitários)
└── App.tsx (routing e layout principal)
```

### Padrões de Código
- Component composition
- Custom hooks
- Context API para estado global
- Props drilling evitado
- Type safety com TypeScript
- Error boundaries preparados
- Consistent naming conventions

## 🚀 Como Usar

### Para Desenvolvedores

1. **Setup inicial**
   ```bash
   npm install
   cp .env.example .env
   # Editar .env com credenciais do Supabase
   ```

2. **Configurar Supabase**
   - Criar projeto no Supabase
   - Executar `supabase-setup.sql`
   - Copiar URL e Anon Key

3. **Rodar aplicação**
   ```bash
   npm run dev
   ```

### Para Usuários Finais

1. **Criar conta**
   - Acessar página de registro
   - Preencher formulário
   - Confirmar email (se habilitado)

2. **Publicar primeiro vídeo**
   - Ir para página "Criar"
   - Colar URL do YouTube
   - Adicionar título e descrição
   - Selecionar categoria
   - Publicar

3. **Interagir**
   - Curtir vídeos no feed
   - Comentar em posts
   - Seguir usuários interessantes
   - Iniciar conversas no chat

## 📊 Modelo de Dados

### Tabelas Principais
- **profiles** - Dados do usuário
- **videos** - Conteúdo publicado
- **likes** - Curtidas (relação many-to-many)
- **comments** - Comentários
- **follows** - Relacionamentos entre usuários
- **messages** - Mensagens diretas

### Relacionamentos
- User → Videos (1:N)
- User → Likes (1:N)
- Video → Likes (1:N)
- User → Comments (1:N)
- Video → Comments (1:N)
- User → Follows → User (N:N)
- User → Messages → User (N:N)

## 🎯 Diferenciais

1. **Interface Moderna** - Design vibrante e energético
2. **Totalmente Funcional** - Todas as features implementadas
3. **Modo Escuro** - Suporte nativo
4. **Realtime** - Chat e notificações instantâneas
5. **Responsivo** - Perfeito em qualquer dispositivo
6. **Type-Safe** - TypeScript em todo o código
7. **Escalável** - Arquitetura preparada para crescimento
8. **Seguro** - RLS e autenticação robusta

## 🔮 Futuras Melhorias

- [ ] Upload direto de vídeos
- [ ] Notificações push
- [ ] Sistema de hashtags
- [ ] Busca e filtros avançados
- [ ] Trending/populares
- [ ] Stories temporários
- [ ] Playlists
- [ ] Modo PiP para vídeos
- [ ] Compartilhamento social
- [ ] Analytics para criadores
- [ ] Moderação de conteúdo
- [ ] Reportar conteúdo inapropriado
- [ ] Verificação de conta
- [ ] Badges e conquistas

---

**MemeVibe** - Onde o humor encontra a tecnologia! 🎭✨
