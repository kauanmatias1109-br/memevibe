# 🤝 Guia de Contribuição - MemeVibe

Obrigado por considerar contribuir com o MemeVibe! Este documento fornece diretrizes para contribuir com o projeto.

## 📋 Código de Conduta

- Seja respeitoso e inclusivo
- Aceite críticas construtivas
- Foque no que é melhor para a comunidade
- Mostre empatia com outros membros

## 🚀 Como Contribuir

### 1. Reportar Bugs

Encontrou um bug? Ótimo! Nos ajude a corrigi-lo:

1. Verifique se o bug já não foi reportado
2. Inclua informações detalhadas:
   - Passos para reproduzir
   - Comportamento esperado vs atual
   - Screenshots (se aplicável)
   - Informações do ambiente (navegador, SO, etc)

### 2. Sugerir Funcionalidades

Tem uma ideia legal? Compartilhe!

1. Descreva a funcionalidade em detalhes
2. Explique por que seria útil
3. Sugira como poderia ser implementada
4. Adicione mockups/wireframes se possível

### 3. Contribuir com Código

#### Setup do Ambiente

```bash
# Fork o repositório
# Clone seu fork
git clone https://github.com/seu-usuario/memevibe.git

# Entre no diretório
cd memevibe

# Instale dependências
npm install

# Crie uma branch para sua feature
git checkout -b feature/minha-feature
```

#### Padrões de Código

**TypeScript**
- Use TypeScript sempre
- Evite `any` - prefira tipos específicos
- Documente interfaces complexas

**Componentes React**
```typescript
// ✅ Bom
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  onClick: () => void;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary',
  onClick,
  children 
}) => {
  return <button>{children}</button>;
};

// ❌ Evite
export const Button = (props: any) => {
  return <button>{props.children}</button>;
};
```

**Naming Conventions**
- Componentes: `PascalCase` (ex: `VideoCard`)
- Funções: `camelCase` (ex: `handleSubmit`)
- Constantes: `UPPER_SNAKE_CASE` (ex: `MAX_VIDEO_LENGTH`)
- Arquivos: Mesmo nome do componente principal

**Estrutura de Arquivos**
```
src/
├── components/
│   ├── ui/           # Componentes base reutilizáveis
│   ├── video/        # Componentes relacionados a vídeos
│   ├── auth/         # Componentes de autenticação
│   └── [feature]/    # Outros componentes por feature
├── pages/            # Componentes de página
├── contexts/         # React Contexts
├── lib/              # Utilitários e configurações
└── hooks/            # Custom hooks (se necessário)
```

**CSS/Tailwind**
- Use classes do Tailwind sempre que possível
- Para estilos complexos, use `@apply` no CSS
- Mantenha classes organizadas (layout → espaçamento → cores → outros)
- Use dark mode classes: `dark:bg-gray-800`

```tsx
// ✅ Bom - organizado e legível
<div className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">

// ❌ Evite - desorganizado
<div className="shadow-md bg-white gap-3 rounded-lg dark:bg-gray-800 flex p-4 items-center">
```

**Estado e Props**
- Prefira composição sobre props drilling
- Use Context para estado global
- Mantenha estado local quando possível
- Evite prop drilling > 2 níveis

**Supabase/Database**
- Sempre use Row Level Security
- Prefira queries específicas sobre `select('*')`
- Trate erros adequadamente
- Use transactions para operações relacionadas

```typescript
// ✅ Bom
const { data, error } = await supabase
  .from('videos')
  .select('id, title, created_at')
  .eq('user_id', userId)
  .limit(10);

if (error) {
  console.error('Error loading videos:', error);
  return;
}

// ❌ Evite
const { data } = await supabase
  .from('videos')
  .select('*');
```

#### Commits

Use conventional commits:

```
feat: adiciona sistema de notificações
fix: corrige bug no upload de vídeos
docs: atualiza README com novas instruções
style: formata código com prettier
refactor: reorganiza estrutura de pastas
test: adiciona testes para VideoCard
chore: atualiza dependências
```

#### Pull Request

1. Atualize sua branch com a main
   ```bash
   git checkout main
   git pull upstream main
   git checkout sua-branch
   git rebase main
   ```

2. Teste tudo
   ```bash
   npm run build
   # Teste manualmente todas as funcionalidades afetadas
   ```

3. Crie o PR com:
   - Título descritivo
   - Descrição detalhada do que foi feito
   - Screenshots/GIFs se houver mudanças visuais
   - Referência a issues relacionadas

4. Template de PR:
   ```markdown
   ## Descrição
   Breve descrição das mudanças

   ## Tipo de mudança
   - [ ] Bug fix
   - [ ] Nova funcionalidade
   - [ ] Breaking change
   - [ ] Documentação

   ## Como testar
   1. Passo 1
   2. Passo 2
   3. Passo 3

   ## Screenshots
   (se aplicável)

   ## Checklist
   - [ ] Código segue os padrões do projeto
   - [ ] Comentei código complexo
   - [ ] Atualizei documentação
   - [ ] Minhas mudanças não quebram funcionalidades existentes
   - [ ] Testei em diferentes navegadores
   - [ ] Testei responsividade
   ```

## 🎨 Contribuições de Design

Designers são bem-vindos! Você pode contribuir com:

- Mockups de novas features
- Melhorias de UX/UI
- Ícones personalizados
- Animações e micro-interações
- Temas alternativos

Ferramentas sugeridas: Figma, Adobe XD, Sketch

## 📚 Contribuições de Documentação

Documentação é crucial! Você pode ajudar:

- Corrigindo erros de digitação
- Melhorando explicações
- Adicionando exemplos
- Traduzindo para outros idiomas
- Criando tutoriais em vídeo

## 🐛 Primeiro Bug/Issue?

Procure issues marcadas com:
- `good first issue` - Ótimas para começar
- `help wanted` - Precisamos de ajuda aqui
- `documentation` - Melhorias em docs

## ❓ Perguntas?

- Abra uma issue com a tag `question`
- Entre em contato através das discussões
- Consulte a documentação existente

## 🏆 Reconhecimento

Todos os contribuidores serão reconhecidos! Seu nome será adicionado à lista de colaboradores.

## 📄 Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a mesma licença do projeto (MIT).

---

## 🌟 Áreas que Precisam de Ajuda

### Alto Prioridade
- [ ] Testes unitários e de integração
- [ ] Tratamento de erros mais robusto
- [ ] Otimização de performance
- [ ] Acessibilidade (A11y)
- [ ] Internacionalização (i18n)

### Média Prioridade
- [ ] PWA support
- [ ] Upload direto de vídeos
- [ ] Sistema de notificações
- [ ] Busca e filtros avançados
- [ ] Analytics e métricas

### Baixa Prioridade
- [ ] Temas customizáveis
- [ ] Plugins/extensões
- [ ] Mobile app (React Native)
- [ ] Desktop app (Electron)

## 💻 Stack Técnica

Familiarize-se com:
- React 19 + TypeScript
- Tailwind CSS 4
- Supabase (Auth, Database, Realtime)
- Vite
- date-fns
- Lucide React

## 🔗 Recursos Úteis

- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind Docs](https://tailwindcss.com/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Conventional Commits](https://www.conventionalcommits.org)

---

**Obrigado por tornar o MemeVibe melhor! 🎭✨**
