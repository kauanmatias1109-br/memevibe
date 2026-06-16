# 🚀 Guia Rápido - MemeVibe

Este guia vai te ajudar a colocar o MemeVibe no ar em poucos minutos!

## ⚡ Início Rápido (5 minutos)

### 1️⃣ Instalar Dependências

```bash
npm install
```

### 2️⃣ Configurar Supabase

#### Opção A: Usar Demo (Teste Local - Limitado)
A aplicação já vem configurada com valores demo. Apenas execute:

```bash
npm run dev
```

**Nota**: Com configuração demo, as funcionalidades de banco de dados não funcionarão. Você verá a interface, mas não poderá criar conta ou interagir.

#### Opção B: Configurar Supabase Completo (Recomendado)

##### Passo 1: Criar Projeto no Supabase
1. Acesse [supabase.com](https://supabase.com)
2. Crie uma conta (gratuito)
3. Clique em "New Project"
4. Preencha:
   - Nome do projeto: `memevibe`
   - Database Password: (anote a senha)
   - Region: Escolha a mais próxima
5. Aguarde ~2 minutos para o projeto ser criado

##### Passo 2: Obter Credenciais
1. No dashboard do projeto, vá em **Settings** (⚙️)
2. Clique em **API**
3. Copie:
   - **URL** (Project URL)
   - **anon public** key

##### Passo 3: Configurar .env
Edite o arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-aqui
```

##### Passo 4: Executar SQL Setup
1. No Supabase, vá em **SQL Editor** (no menu lateral)
2. Clique em **New query**
3. Copie TODO o conteúdo do arquivo `supabase-setup.sql`
4. Cole no editor
5. Clique em **RUN** (ou pressione Ctrl+Enter)
6. Aguarde a execução (deve aparecer "Success")

##### Passo 5: Configurar Email Auth (Opcional)
1. Vá em **Authentication** → **Providers**
2. Habilite **Email**
3. Configure:
   - ✅ Enable Email provider
   - ✅ Confirm email (recomendado para produção)
   - Para desenvolvimento, pode desabilitar confirmação de email

### 3️⃣ Rodar Aplicação

```bash
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173) no navegador

### 4️⃣ Criar Primeira Conta

1. Clique em **Cadastre-se**
2. Preencha o formulário:
   - Username: `@seuusername`
   - Nome: `Seu Nome`
   - Email: `seu@email.com`
   - Senha: (mínimo 6 caracteres)
3. Clique em **Criar conta**
4. Se a confirmação de email estiver habilitada, verifique sua caixa de entrada

### 5️⃣ Publicar Primeiro Vídeo

1. Clique no ícone **➕ Criar**
2. Preencha:
   - Título: `Meu primeiro meme`
   - URL do Vídeo: Cole um link do YouTube (ex: `https://youtube.com/watch?v=dQw4w9WgXcQ`)
   - Categoria: Selecione uma
3. Clique em **Publicar**
4. Volte para o **Feed** e veja seu vídeo!

## 🎨 Testar Funcionalidades

### ❤️ Curtir Vídeos
- Clique no ícone de coração em qualquer vídeo
- O contador aumenta imediatamente

### 💬 Comentar
- Clique no ícone de mensagem
- Digite um comentário
- Envie e veja na lista

### 👤 Editar Perfil
1. Vá para **Perfil**
2. Clique em **Editar perfil**
3. Altere:
   - Nome de exibição
   - Bio
   - Estilo de humor favorito
4. Salve as alterações

### 💌 Chat (Requer 2+ Usuários)
1. Crie uma segunda conta (use aba anônima/outro navegador)
2. Na conta original, vá para **Chat**
3. Para iniciar conversa, você precisa:
   - Encontrar o usuário no feed
   - Ou ter uma mensagem iniciada

**Dica**: Para testar chat localmente, use 2 navegadores diferentes ou modo anônimo.

### 🌓 Modo Escuro
- Clique no ícone de lua/sol no navbar
- A preferência é salva automaticamente

## 📱 Testar Responsividade

### Desktop
- Navegação no topo
- Grid de vídeos em múltiplas colunas
- Chat com sidebar fixa

### Mobile
- Abra em um celular ou use DevTools (F12 → Toggle device toolbar)
- Navegação no rodapé
- Layout de coluna única
- Chat em tela cheia

## 🐛 Solução de Problemas

### "Erro ao criar conta"
- ✅ Verifique se o SQL foi executado corretamente
- ✅ Confirme que as credenciais no .env estão corretas
- ✅ Tente uma senha com 6+ caracteres
- ✅ Use um email válido

### "Vídeos não aparecem"
- ✅ Certifique-se de que publicou com status "Publicado"
- ✅ Recarregue a página
- ✅ Verifique o console do navegador (F12) para erros

### "Chat não funciona"
- ✅ Você precisa de pelo menos 2 usuários
- ✅ Verifique se o Realtime está habilitado no Supabase
- ✅ Teste enviando uma mensagem de outro navegador

### Erros de CORS
- ✅ No Supabase, vá em **Settings** → **API**
- ✅ Verifique **CORS Origins** (deve incluir `http://localhost:5173`)

### Database errors
- ✅ Re-execute o `supabase-setup.sql`
- ✅ Verifique se todas as tabelas foram criadas:
  - profiles, videos, likes, comments, follows, messages
- ✅ Verifique se RLS está habilitado

## 🔑 Comandos Úteis

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build de produção
npm run preview
```

## 📚 Próximos Passos

1. ✅ Explore todas as funcionalidades
2. ✅ Leia o `FEATURES.md` para detalhes completos
3. ✅ Customize as cores no Tailwind
4. ✅ Adicione seus próprios vídeos favoritos
5. ✅ Convide amigos para testar!

## 💡 Dicas Pro

### Performance
- Use thumbnails otimizadas (recomendado: 640x360px)
- Links do YouTube carregam mais rápido que vídeos diretos
- Limite descrições a ~200 caracteres

### Segurança
- **NUNCA** commite o arquivo `.env` com credenciais reais
- Use senhas fortes (>8 caracteres, mix de letras, números, símbolos)
- Em produção, sempre habilite confirmação de email

### UX
- Adicione thumbnails atraentes nos vídeos
- Use títulos descritivos e engraçados
- Categorize corretamente para melhor descoberta
- Interaja com a comunidade (curtir, comentar, seguir)

## 🆘 Precisa de Ajuda?

### Documentação
- 📖 README.md - Visão geral e setup
- 🎯 FEATURES.md - Funcionalidades detalhadas
- 📂 Código fonte comentado

### Recursos Supabase
- [Documentação Oficial](https://supabase.com/docs)
- [Tutoriais](https://supabase.com/docs/guides/getting-started)
- [Discord Community](https://discord.supabase.com)

### Recursos React
- [React Docs](https://react.dev)
- [Tailwind Docs](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

## 🎉 Tudo Pronto!

Agora você tem uma rede social completa de vídeos de humor funcionando!

**Divirta-se compartilhando memes! 🎭✨**

---

Feito com ❤️ e muito humor
