# 🔧 Guia de Troubleshooting - MemeVibe

Soluções para problemas comuns e erros frequentes.

## 🚨 Problemas Comuns

### 1. Erro ao Criar Conta

#### Sintoma
```
Error: Invalid email or password
Error: User already exists
Error: Failed to create profile
```

#### Soluções

**A. Email já existe**
- Use um email diferente
- Ou faça login com o email existente
- Verifique se não criou a conta anteriormente

**B. Senha muito fraca**
- Use no mínimo 6 caracteres
- Recomendado: 8+ caracteres com letras e números

**C. Tabela profiles não existe**
```bash
# Execute o setup SQL novamente
# No SQL Editor do Supabase, rode:
```
```sql
-- Verifique se a tabela existe
SELECT * FROM profiles LIMIT 1;

-- Se não existir, execute todo o supabase-setup.sql
```

**D. RLS bloqueando inserção**
```sql
-- Verifique as políticas
SELECT * FROM pg_policies WHERE tablename = 'profiles';

-- Recrie a política de INSERT se necessário
DROP POLICY IF EXISTS "Usuários podem inserir próprio perfil" ON profiles;
CREATE POLICY "Usuários podem inserir próprio perfil" 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);
```

### 2. Vídeos Não Aparecem no Feed

#### Sintoma
Feed vazio mesmo após publicar vídeos

#### Soluções

**A. Status não é 'published'**
```sql
-- Verifique o status dos vídeos
SELECT id, title, status FROM videos;

-- Atualize se necessário
UPDATE videos SET status = 'published' WHERE status != 'published';
```

**B. RLS bloqueando leitura**
```sql
-- Verifique política de SELECT
SELECT * FROM pg_policies WHERE tablename = 'videos' AND cmd = 'SELECT';

-- Recrie se necessário
DROP POLICY IF EXISTS "Vídeos públicos visíveis" ON videos;
CREATE POLICY "Vídeos públicos visíveis" 
  ON videos FOR SELECT 
  USING (status = 'published' OR user_id = auth.uid());
```

**C. Problema no JOIN com profiles**
```sql
-- Teste query manualmente
SELECT v.*, p.* 
FROM videos v
LEFT JOIN profiles p ON v.user_id = p.id
WHERE v.status = 'published';
```

### 3. Curtidas Não Funcionam

#### Sintoma
Clica no coração mas nada acontece

#### Soluções

**A. Não está logado**
- Verifique se está autenticado
- Faça logout e login novamente

**B. RLS bloqueando**
```sql
-- Verificar políticas de likes
SELECT * FROM pg_policies WHERE tablename = 'likes';

-- Recriar políticas
DROP POLICY IF EXISTS "Usuários podem curtir" ON likes;
CREATE POLICY "Usuários podem curtir" 
  ON likes FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários podem descurtir" ON likes;
CREATE POLICY "Usuários podem descurtir" 
  ON likes FOR DELETE 
  USING (auth.uid() = user_id);
```

**C. Trigger não está atualizando contador**
```sql
-- Verificar se trigger existe
SELECT * FROM pg_trigger WHERE tgname = 'likes_count_trigger';

-- Recriar se necessário (veja supabase-setup.sql)
```

### 4. Comentários Não Aparecem

#### Sintoma
Comentário é enviado mas não aparece na lista

#### Soluções

**A. Problema no JOIN com profiles**
```sql
-- Teste query
SELECT c.*, p.* 
FROM comments c
LEFT JOIN profiles p ON c.user_id = p.id
WHERE c.video_id = 'VIDEO_ID';
```

**B. RLS bloqueando**
```sql
-- Verificar e recriar políticas
DROP POLICY IF EXISTS "Comentários visíveis" ON comments;
CREATE POLICY "Comentários visíveis" 
  ON comments FOR SELECT 
  USING (true);
```

### 5. Chat Não Atualiza em Tempo Real

#### Sintoma
Mensagens não aparecem automaticamente

#### Soluções

**A. Realtime não habilitado**
1. No Supabase, vá em **Database** → **Replication**
2. Habilite replicação para a tabela `messages`
3. Salve as mudanças

**B. Subscription não conectada**
```typescript
// Verifique no console do navegador
// Deve aparecer: WebSocket connected

// Se não, verifique a URL do Supabase
console.log(import.meta.env.VITE_SUPABASE_URL);
```

**C. Porta bloqueada**
- Realtime usa WebSocket (porta padrão: 443)
- Verifique firewall/proxy
- Teste em outra rede

### 6. "Failed to fetch" ou Erros de CORS

#### Sintoma
```
Failed to fetch
CORS policy blocked
Network error
```

#### Soluções

**A. URL do Supabase incorreta**
```bash
# Verifique .env
cat .env

# Deve ser algo como:
# VITE_SUPABASE_URL=https://xxxxx.supabase.co
# Não deve ter barra no final!
```

**B. Chave incorreta**
```bash
# Verifique se está usando a chave ANON (pública)
# Não use a SERVICE_ROLE key no frontend!
```

**C. CORS não configurado**
No Supabase:
1. **Settings** → **API**
2. **CORS Origins**: Adicione `http://localhost:5173`
3. Para produção, adicione seu domínio

### 7. Modo Escuro Não Persiste

#### Sintoma
Ao recarregar, volta para modo claro

#### Soluções

**A. LocalStorage bloqueado**
```javascript
// Teste no console
localStorage.setItem('test', 'value');
localStorage.getItem('test'); // Deve retornar 'value'
```

**B. Navegação privada**
- Modo privado pode bloquear localStorage
- Teste em janela normal

**C. Extensões do navegador**
- Desabilite extensões de privacidade
- Teste em modo incógnito sem extensões

### 8. Vídeos do YouTube Não Carregam

#### Sintoma
Player mostra "Vídeo não disponível"

#### Soluções

**A. URL incorreta**
```
✅ Correto:
https://youtube.com/watch?v=VIDEO_ID
https://youtu.be/VIDEO_ID

❌ Errado:
youtube.com/watch?v=VIDEO_ID (sem https)
https://youtube.com/VIDEO_ID (formato errado)
```

**B. Vídeo com restrições**
- Alguns vídeos não permitem embed
- Teste com outro vídeo
- Verifique se o vídeo é público

**C. Problema de regex**
```typescript
// Verifique a função getVideoEmbedUrl no VideoCard.tsx
// Teste com console.log para debug
```

### 9. Erro 403 Forbidden

#### Sintoma
```
Error 403: Forbidden
Access denied
```

#### Soluções

**A. RLS muito restritivo**
```sql
-- Temporariamente desabilite RLS para debug
ALTER TABLE nome_tabela DISABLE ROW LEVEL SECURITY;

-- Teste se funciona
-- Se sim, o problema está nas políticas

-- IMPORTANTE: Reabilite depois!
ALTER TABLE nome_tabela ENABLE ROW LEVEL SECURITY;
```

**B. Usuário não autenticado**
```typescript
// Verifique auth state
const { user } = useAuth();
console.log('User:', user); // Deve ter um objeto, não null
```

**C. Token expirado**
- Faça logout e login novamente
- Limpe cookies e tente novamente

### 10. Build Falha

#### Sintoma
```
npm run build
ERROR: Build failed
```

#### Soluções

**A. Erros de TypeScript**
```bash
# Rode o TypeScript check
npx tsc --noEmit

# Corrija os erros mostrados
```

**B. Dependências faltando**
```bash
# Reinstale dependências
rm -rf node_modules package-lock.json
npm install
```

**C. Memória insuficiente**
```bash
# Aumente memória do Node
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

## 🔍 Ferramentas de Debug

### 1. Console do Navegador

Pressione **F12** e verifique:

**Console**: Erros JavaScript
```javascript
// Mensagens úteis:
console.log('Estado atual:', state);
console.error('Erro:', error);
```

**Network**: Requisições ao Supabase
- Verifique status codes (200 OK, 401 Unauthorized, etc)
- Inspecione payloads de request/response
- Verifique headers

**Application**: LocalStorage e Session
- Verifique `darkMode`
- Verifique tokens do Supabase

### 2. Supabase Dashboard

**Table Editor**
- Visualize dados diretamente
- Insira/edite dados manualmente
- Verifique se dados estão salvando

**SQL Editor**
- Execute queries de teste
- Verifique índices e constraints
- Analise performance

**Logs**
- Veja logs em tempo real
- Filtre por tipo de erro
- Identifique queries lentas

**Auth**
- Visualize usuários criados
- Resete senhas
- Verifique sessions ativas

### 3. React DevTools

Instale: [React DevTools](https://react.dev/learn/react-developer-tools)

Use para:
- Inspecionar componentes
- Ver props e state
- Verificar re-renders
- Analisar performance

## 📝 Checklist de Debug

Antes de reportar um bug, verifique:

- [ ] Credenciais do Supabase estão corretas no .env
- [ ] Todas as tabelas foram criadas (execute SQL setup)
- [ ] RLS está habilitado e políticas estão corretas
- [ ] Usuário está autenticado (verificar useAuth())
- [ ] Console do navegador não mostra erros
- [ ] Network tab mostra requests bem-sucedidos
- [ ] Realtime está habilitado (para chat)
- [ ] Build roda sem erros (npm run build)
- [ ] Tentou em outro navegador
- [ ] Tentou fazer logout/login
- [ ] Limpou cache e cookies
- [ ] Versões das dependências estão corretas

## 🆘 Problemas Não Resolvidos?

### 1. Limpar Tudo e Recomeçar

```bash
# Backup seus dados antes!

# Limpar node_modules
rm -rf node_modules package-lock.json
npm install

# Limpar build
rm -rf dist

# No Supabase: Delete todas as tabelas e reexecute setup SQL

# Limpar LocalStorage (no console do navegador)
localStorage.clear();

# Rebuild
npm run build
npm run dev
```

### 2. Verificar Versões

```bash
# Node version (recomendado: 18+)
node --version

# npm version
npm --version

# Versões das dependências
npm list
```

### 3. Logs Detalhados

Adicione logs em pontos críticos:

```typescript
// No início de funções importantes
console.log('=== FUNÇÃO INICIADA ===');
console.log('Params:', params);

// Após queries
console.log('Query result:', data);
console.log('Query error:', error);

// Estado de auth
console.log('User state:', user);
console.log('Session:', session);
```

### 4. Modo Debug do Supabase

```typescript
// Habilite logs detalhados
const supabase = createClient(url, key, {
  auth: {
    debug: true, // Logs de autenticação
  },
  db: {
    debug: true, // Logs de queries
  },
});
```

## 📚 Recursos Adicionais

- [Supabase Docs](https://supabase.com/docs)
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind Docs](https://tailwindcss.com/docs)

## 💬 Onde Pedir Ajuda

1. **Issues do GitHub**: Reporte bugs
2. **Discussões**: Perguntas gerais
3. **Supabase Discord**: Problemas com Supabase
4. **Stack Overflow**: Tag com `supabase` e `react`

---

**Não desista! Todo bug tem solução! 🐛→✨**
