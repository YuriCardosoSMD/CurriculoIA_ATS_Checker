# CurrículoIA — Analisador de Currículo com IA (ATS Checker)

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3.23-3E67B1?style=flat-square)
![Vitest](https://img.shields.io/badge/Vitest-2.1-6E9F18?style=flat-square&logo=vitest&logoColor=white)

Micro-SaaS full stack que compara o texto de um currículo com a descrição de uma vaga e gera um diagnóstico de compatibilidade ATS (score de 0 a 100, palavras-chave ausentes, pontos fortes/fracos e sugestões de reescrita), além de carta de apresentação personalizada no plano PRO.

Projeto desenvolvido para portfólio técnico no contexto do curso **Itaú: Bootcamp Java com Inteligência Artificial**, com foco em validação estrita de saídas de LLM, controle de acesso no servidor e execução local sem custo de API via modo demo heurístico.

---

## Destaques técnicos e arquitetura

- **Validação estrita da saída da IA com Zod:** respostas do modelo passam por remoção de cercas Markdown, `JSON.parse` e `aiAnalysisSchema` (com *clamp* de `score` entre `0` e `100`).
- **Prompts isolados e cliente LLM resiliente:** prompts versionados em `src/lib/prompts.ts`, chamadas `fetch` com timeout de 25s (`AbortSignal.timeout`) e erros encapsulados em `AIServiceError` sem vazar detalhes internos do banco.
- **Modo demo heurístico:** quando `OPENAI_API_KEY` está vazia, a análise usa tokenização e frequência de termos em `src/lib/heuristic.ts`, permitindo testar todo o fluxo sem chave paga.
- **Autenticação e autorização por recurso:** JWT HS256 (`jose`) em cookie `httpOnly`, middleware no Edge protegendo `/dashboard` e consultas Prisma filtradas por `userId`.
- **Regras de plano no servidor:** limite de 3 análises/mês (calculado em UTC) no plano `FREE` e bloqueio de simulação de plano (`/api/plan`) em produção sem `ALLOW_PLAN_SIMULATION="true"`.

```mermaid
flowchart LR
    U["Usuário (Browser)"] --> MW["Middleware Edge (JWT Cookie)"]
    MW -->|"/dashboard/*"| UI["App Router Pages & Forms"]
    UI --> API["Route Handlers (/api/*)"]
    API --> ZOD["Validação de Entrada (Zod)"]
    ZOD --> USAGE["Regra de Uso / Plano (Prisma)"]
    USAGE --> AI{"OPENAI_API_KEY?"}
    AI -->|"Sim"| LLM["API OpenAI Compatível (Timeout 25s)"]
    AI -->|"Não"| DEMO["Modo Demo Heurístico"]
    LLM --> OUT["Parse + Schema Zod"]
    DEMO --> DB["Prisma ORM (SQLite / PostgreSQL)"]
    OUT --> DB
```

---

## Stack utilizada

| Camada | Tecnologia | Uso no projeto |
| --- | --- | --- |
| Framework Full Stack | Next.js 14 (App Router) + React 18 | Páginas SSR, Server Components, Middleware e Route Handlers |
| Linguagem | TypeScript 5.6 | Tipagem estrita (`strict: true`) no front e back-end |
| Estilização | Tailwind CSS 3.4 | Interface responsiva e componentes utilitários |
| Persistência | Prisma ORM 5.22 (SQLite dev / PostgreSQL prod) | Modelos `User`, `Analysis` e `CoverLetter` |
| Autenticação | `jose` + `bcryptjs` | Tokens JWT HS256 em cookie `httpOnly` e hash de senha |
| Validação | Zod 3.23 | Schemas de entrada das rotas e validação da resposta da IA |
| Testes | Vitest 2.1 | Testes unitários sem dependência de banco ou API externa |

---

## Estrutura do projeto

```text
prisma/
  schema.prisma               # Modelos User, Analysis e CoverLetter
src/
  middleware.ts               # Protege /dashboard e redireciona sessões ativas no Edge
  lib/
    ai.ts                     # Cliente LLM com timeout, AIServiceError e fallback para modo demo
    auth.ts                   # Criação/remoção de cookie httpOnly e lookup do usuário atual
    db.ts                     # Instância singleton do PrismaClient
    heuristic.ts              # Motor heurístico de palavras-chave e carta demo
    json.ts                   # Parse seguro de listas JSON armazenadas como string no SQLite
    plans.ts                  # Tipos de plano, limite gratuito (3/mês) e flag de simulação
    prompts.ts                # Prompts versionados para análise ATS e carta de apresentação
    session.ts                # Assinatura e verificação JWT compatível com Edge Runtime
    usage.ts                  # Contagem mensal (UTC) de análises por usuário
    validators.ts             # Schemas Zod de entrada e da resposta estruturada da IA
    *.test.ts                 # Suíte de testes unitários (28 casos)
  app/
    page.tsx                  # Landing page pública com comparativo FREE vs PRO
    login/ & register/        # Páginas de autenticação
    dashboard/                # Painel principal, histórico e detalhe da análise ([id])
    api/
      auth/{register,login,logout}/route.ts
      analyze/route.ts        # Cria análise ATS aplicando cota mensal
      cover-letter/route.ts   # Gera carta de apresentação (exclusivo PRO)
      plan/route.ts           # Troca simulada de plano (controlada por ambiente)
  components/                 # Formulários, badges e cartões de UI
```

---

## Como executar localmente

### Pré-requisitos

- **Node.js 20+** e **npm**

### Variáveis de ambiente

Copie `.env.example` para `.env`:

| Variável | Obrigatória | Padrão (`.env.example`) | Descrição |
| --- | --- | --- | --- |
| `DATABASE_URL` | Sim | `"file:./dev.db"` | String de conexão do Prisma (SQLite local ou PostgreSQL) |
| `JWT_SECRET` | Sim em prod | `"troque-por-uma-string-longa-e-aleatoria"` | Segredo HS256 (mínimo de 32 caracteres em `NODE_ENV=production`) |
| `OPENAI_API_KEY` | Não | `""` | Chave da API de IA; se vazia, ativa o **modo demo** |
| `OPENAI_MODEL` | Não | `"gpt-4o-mini"` | Identificador do modelo compatível com `/chat/completions` |
| `OPENAI_BASE_URL` | Não | `"https://api.openai.com/v1"` | URL base da API compatível (OpenAI, Groq, OpenRouter, etc.) |
| `ALLOW_PLAN_SIMULATION` | Não | `"true"` | Libera `/api/plan` em produção quando `"true"` |

### Comandos

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente (PowerShell)
Copy-Item .env.example .env

# 3. Criar o banco SQLite local
npm run db:push

# 4. Iniciar o servidor de desenvolvimento (http://localhost:3000)
npm run dev
```

Para executar verificações de qualidade e build de produção:

```bash
npm test          # Executa os 28 testes unitários (Vitest)
npm run typecheck # Verifica tipagem TypeScript (tsc --noEmit)
npm run lint      # Executa ESLint (next lint)
npm run build     # Gera Prisma Client e compila a aplicação
```

---

## Exemplos de uso

### Endpoints principais

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Pública | Cria usuário (`FREE`) e grava cookie `session` |
| `POST` | `/api/auth/login` | Pública | Autentica e grava cookie `session` |
| `POST` | `/api/auth/logout` | Pública | Remove o cookie `session` |
| `POST` | `/api/analyze` | Cookie `session` | Executa análise ATS e salva no histórico |
| `POST` | `/api/cover-letter` | Cookie `session` (`PRO`) | Gera carta de apresentação vinculada a uma análise |
| `POST` | `/api/plan` | Cookie `session` | Alterna entre `FREE` e `PRO` (simulação) |

### Exemplo via `curl`

1. **Cadastrar usuário salvando o cookie de sessão:**

```bash
curl -i -c cookies.txt -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana Silva","email":"ana@exemplo.com","password":"Password123"}'
```

Resposta (`201 Created`):

```json
{ "ok": true }
```

2. **Criar uma análise de currículo:**

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "jobTitle": "Pessoa Desenvolvedora Full Stack",
    "resumeText": "Desenvolvedora com 3 anos de experiência em TypeScript, React, Next.js, Node.js, PostgreSQL, Prisma ORM, testes automatizados com Vitest e integração com APIs REST em produção...",
    "jobDescription": "Buscamos pessoa desenvolvedora com sólida experiência em TypeScript, React, Next.js, bancos relacionais, Docker e boas práticas de testes."
  }'
```

Resposta (`201 Created`):

```json
{ "id": "cm4abc123xyz" }
```

3. **Simular upgrade para `PRO` e gerar carta de apresentação:**

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/plan \
  -H "Content-Type: application/json" \
  -d '{"plan":"PRO"}'

curl -b cookies.txt -X POST http://localhost:3000/api/cover-letter \
  -H "Content-Type: application/json" \
  -d '{"analysisId":"cm4abc123xyz"}'
```

---

## Possíveis evoluções (Roadmap)

- [ ] Upload de currículo em PDF/DOCX com extração de texto no servidor
- [ ] Pagamento real via Stripe Checkout + Webhook substituindo `/api/plan`
- [ ] Rate limiting nas rotas de autenticação e IA + reserva transacional de cota mensal
- [ ] Testes E2E com Playwright e pipeline CI no GitHub Actions
- [ ] Deploy em produção com PostgreSQL (Neon/Supabase) e migrations versionadas (`prisma migrate`)
