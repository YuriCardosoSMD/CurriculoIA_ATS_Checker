This file is a merged representation of the entire codebase, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of the entire repository's contents.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
````
prisma/
  schema.prisma
src/
  app/
    api/
      analyze/
        route.ts
      auth/
        login/
          route.ts
        logout/
          route.ts
        register/
          route.ts
      cover-letter/
        route.ts
      plan/
        route.ts
    dashboard/
      analysis/
        [id]/
          page.tsx
      page.tsx
    login/
      page.tsx
    register/
      page.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    AnalyzeForm.tsx
    AuthForm.tsx
    CoverLetterSection.tsx
    LogoutButton.tsx
    Navbar.tsx
    PlanCard.tsx
    ScoreBadge.tsx
  lib/
    ai.test.ts
    ai.ts
    auth.ts
    db.ts
    heuristic.test.ts
    heuristic.ts
    json.test.ts
    json.ts
    plans.test.ts
    plans.ts
    prompts.ts
    session.test.ts
    session.ts
    usage.ts
    validators.test.ts
    validators.ts
  middleware.ts
.env.example
.eslintrc.json
.gitignore
next.config.mjs
package.json
postcss.config.mjs
README.md
tailwind.config.ts
tsconfig.json
tsconfig.tsbuildinfo
vitest.config.ts
````

# Files

## File: prisma/schema.prisma
````prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite" // troque para "postgresql" em produção
  url      = env("DATABASE_URL")
}

model User {
  id           String        @id @default(cuid())
  name         String
  email        String        @unique
  passwordHash String
  plan         String        @default("FREE") // "FREE" | "PRO"
  createdAt    DateTime      @default(now())
  analyses     Analysis[]
  coverLetters CoverLetter[]
}

model Analysis {
  id              String        @id @default(cuid())
  userId          String
  user            User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  jobTitle        String
  resumeText      String
  jobDescription  String
  score           Int
  summary         String
  // Listas armazenadas como JSON string (SQLite não tem tipo Json no Prisma)
  strengths       String
  weaknesses      String
  missingKeywords String
  suggestions     String
  createdAt       DateTime      @default(now())
  coverLetters    CoverLetter[]

  @@index([userId, createdAt])
}

model CoverLetter {
  id         String   @id @default(cuid())
  userId     String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  analysisId String
  analysis   Analysis @relation(fields: [analysisId], references: [id], onDelete: Cascade)
  content    String
  createdAt  DateTime @default(now())
}
````

## File: src/app/api/auth/logout/route.ts
````typescript
import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";

export async function POST() {
  destroySession();
  return NextResponse.json({ ok: true });
}
````

## File: src/app/dashboard/analysis/[id]/page.tsx
````typescript
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { parseStringArray } from "@/lib/json";
import ScoreBadge from "@/components/ScoreBadge";
import CoverLetterSection from "@/components/CoverLetterSection";

export const dynamic = "force-dynamic";

function ListSection({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  if (items.length === 0) return null;
  return (
    <section className="card">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className={`rounded-lg border-l-4 bg-slate-50 px-3 py-2 text-sm ${tone}`}>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function AnalysisPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const analysis = await prisma.analysis.findFirst({
    where: { id: params.id, userId: user.id },
    include: { coverLetters: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!analysis) notFound();

  const missingKeywords = parseStringArray(analysis.missingKeywords);

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="text-sm text-brand-600 hover:underline">
        ← Voltar ao painel
      </Link>

      <section className="card flex flex-col items-center gap-6 sm:flex-row">
        <ScoreBadge score={analysis.score} size="lg" />
        <div>
          <p className="text-sm text-slate-500">Compatibilidade com a vaga</p>
          <h1 className="text-2xl font-bold">{analysis.jobTitle}</h1>
          <p className="mt-2 text-slate-700">{analysis.summary}</p>
        </div>
      </section>

      {missingKeywords.length > 0 && (
        <section className="card">
          <h2 className="mb-3 text-lg font-semibold">Palavras-chave ausentes</h2>
          <div className="flex flex-wrap gap-2">
            {missingKeywords.map((k) => (
              <span key={k} className="rounded-full bg-red-50 px-3 py-1 text-sm text-red-700">
                {k}
              </span>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <ListSection title="Pontos fortes" items={parseStringArray(analysis.strengths)} tone="border-green-500" />
        <ListSection title="Pontos fracos" items={parseStringArray(analysis.weaknesses)} tone="border-red-400" />
      </div>

      <ListSection title="Sugestões de melhoria" items={parseStringArray(analysis.suggestions)} tone="border-brand-500" />

      <CoverLetterSection
        analysisId={analysis.id}
        isPro={user.plan === "PRO"}
        initialContent={analysis.coverLetters[0]?.content ?? null}
      />
    </div>
  );
}
````

## File: src/app/dashboard/page.tsx
````typescript
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getUsage } from "@/lib/usage";
import { isDemoMode } from "@/lib/ai";
import AnalyzeForm from "@/components/AnalyzeForm";
import PlanCard from "@/components/PlanCard";
import ScoreBadge from "@/components/ScoreBadge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [usage, analyses] = await Promise.all([
    getUsage(user),
    prisma.analysis.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, jobTitle: true, score: true, createdAt: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Olá, {user.name.split(" ")[0]} 👋</h1>
        <p className="text-slate-600">Analise seu currículo para uma vaga específica.</p>
      </div>

      {isDemoMode() && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <strong>Modo demo:</strong> nenhuma OPENAI_API_KEY configurada. A análise usa uma heurística
          simples de palavras-chave.
        </div>
      )}

      {!usage.canAnalyze && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Você usou todas as análises grátis deste mês. Faça upgrade para continuar.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <AnalyzeForm disabled={!usage.canAnalyze} />

        <div className="space-y-6">
          <PlanCard plan={user.plan} used={usage.used} limit={usage.limit} />

          <div className="card">
            <h2 className="mb-3 font-semibold">Histórico</h2>
            {analyses.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhuma análise ainda.</p>
            ) : (
              <ul className="space-y-2">
                {analyses.map((a) => (
                  <li key={a.id}>
                    <Link
                      href={`/dashboard/analysis/${a.id}`}
                      className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-50"
                    >
                      <ScoreBadge score={a.score} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{a.jobTitle}</p>
                        <p className="text-xs text-slate-500">
                          {a.createdAt.toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
````

## File: src/app/login/page.tsx
````typescript
import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
````

## File: src/app/register/page.tsx
````typescript
import AuthForm from "@/components/AuthForm";

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
````

## File: src/app/globals.css
````css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer components {
  .card { @apply rounded-xl border border-slate-200 bg-white p-6 shadow-sm; }
  .label { @apply mb-1 block text-sm font-medium text-slate-700; }
  .input { @apply w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-50; }
  .btn-primary { @apply inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50; }
  .btn-secondary { @apply inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50; }
}
````

## File: src/app/layout.tsx
````typescript
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "CurrículoIA — Analisador de currículo com IA",
  description: "Descubra se seu currículo passa nos filtros ATS e gere cartas de apresentação com IA.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <Navbar />
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
````

## File: src/components/AuthForm.tsx
````typescript
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface AuthFormProps {
  mode: "login" | "register";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Algo deu errado");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card mx-auto mt-12 max-w-md">
      <h1 className="mb-6 text-2xl font-bold">{isRegister ? "Criar conta" : "Entrar"}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <div>
            <label htmlFor="name" className="label">Nome</label>
            <input id="name" name="name" required className="input" autoComplete="name" />
          </div>
        )}
        <div>
          <label htmlFor="email" className="label">E-mail</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div>
          <label htmlFor="password" className="label">Senha</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={isRegister ? 8 : undefined}
            className="input"
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
        </div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Aguarde..." : isRegister ? "Criar conta" : "Entrar"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        {isRegister ? "Já tem conta? " : "Ainda não tem conta? "}
        <Link href={isRegister ? "/login" : "/register"} className="font-medium text-brand-600">
          {isRegister ? "Entrar" : "Criar conta"}
        </Link>
      </p>
    </div>
  );
}
````

## File: src/components/CoverLetterSection.tsx
````typescript
"use client";

import { useState } from "react";

interface Props {
  analysisId: string;
  isPro: boolean;
  initialContent: string | null;
}

export default function CoverLetterSection({ analysisId, isPro, initialContent }: Props) {
  const [content, setContent] = useState<string | null>(initialContent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysisId }),
      });
      const data = (await res.json()) as { content?: string; error?: string };
      if (!res.ok || !data.content) throw new Error(data.error ?? "Erro ao gerar carta");
      setContent(data.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Carta de apresentação</h2>
        {!isPro && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
            Exclusivo PRO
          </span>
        )}
      </div>

      {content && (
        <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-800">
          {content}
        </pre>
      )}

      {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}

      <div className="mt-4 flex gap-2">
        <button type="button" onClick={generate} disabled={!isPro || loading} className="btn-primary">
          {loading ? "Gerando..." : content ? "Gerar novamente" : "Gerar carta com IA"}
        </button>
        {content && (
          <button type="button" onClick={copy} className="btn-secondary">
            {copied ? "Copiado!" : "Copiar"}
          </button>
        )}
      </div>
      {!isPro && (
        <p className="mt-2 text-sm text-slate-500">Faça upgrade no painel para desbloquear.</p>
      )}
    </section>
  );
}
````

## File: src/components/LogoutButton.tsx
````typescript
"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleLogout} className="text-slate-500 hover:text-red-600">
      Sair
    </button>
  );
}
````

## File: src/components/Navbar.tsx
````typescript
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand-600">
          Currículo<span className="text-slate-900">IA</span>
        </Link>
        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="text-slate-700 hover:text-brand-600">
              Painel
            </Link>
            <span className="hidden text-slate-500 sm:inline">{user.name}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                user.plan === "PRO" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"
              }`}
            >
              {user.plan}
            </span>
            <LogoutButton />
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm">
            <Link href="/login" className="text-slate-700 hover:text-brand-600">
              Entrar
            </Link>
            <Link href="/register" className="btn-primary">
              Criar conta
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
````

## File: src/components/ScoreBadge.tsx
````typescript
export default function ScoreBadge({ score, size = "sm" }: { score: number; size?: "sm" | "lg" }) {
  const color =
    score >= 75 ? "bg-green-100 text-green-800" : score >= 50 ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800";
  const dims = size === "lg" ? "h-24 w-24 text-3xl" : "h-10 w-10 text-sm";
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full font-bold ${color} ${dims}`}>
      {score}
    </div>
  );
}
````

## File: src/lib/ai.test.ts
````typescript
import { afterEach, describe, expect, it, vi } from "vitest";
import { AIServiceError, analyzeResume, generateCoverLetter, stripMarkdownCodeFence } from "./ai";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
  vi.restoreAllMocks();
});

describe("stripMarkdownCodeFence", () => {
  it("remove cercas ```json e ``` mantendo JSON puro", () => {
    const wrapped = '```json\n{"score": 80}\n```';
    expect(stripMarkdownCodeFence(wrapped)).toBe('{"score": 80}');
  });

  it("retorna texto sem cercas inalterado", () => {
    expect(stripMarkdownCodeFence('  {"score": 90}  ')).toBe('{"score": 90}');
  });
});

describe("analyzeResume", () => {
  it("usa modo demo quando OPENAI_API_KEY não está definida", async () => {
    delete process.env.OPENAI_API_KEY;
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const result = await analyzeResume(
      "Desenvolvedor TypeScript e React",
      "Dev Frontend",
      "Buscamos pessoa com TypeScript, React e Tailwind",
    );

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.summary).toContain("[MODO DEMO]");
  });

  it("valida JSON retornado pela IA mesmo dentro de bloco markdown", async () => {
    process.env.OPENAI_API_KEY = "sk-test-key";
    process.env.OPENAI_BASE_URL = "https://api.example.com/v1/";

    const mockFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  '```json\n{"score": 88, "summary": "Boa aderência", "strengths": ["TypeScript"], "weaknesses": [], "missingKeywords": ["Docker"], "suggestions": ["Detalhar métricas"]}\n```',
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const result = await analyzeResume("Currículo", "Dev", "Descrição");

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0]?.[0]).toBe("https://api.example.com/v1/chat/completions");
    expect(result.score).toBe(88);
    expect(result.missingKeywords).toEqual(["Docker"]);
  });

  it("lança AIServiceError quando a IA retorna JSON inválido", async () => {
    process.env.OPENAI_API_KEY = "sk-test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: "não é json" } }] }), {
        status: 200,
      }),
    );

    await expect(analyzeResume("Currículo", "Dev", "Descrição")).rejects.toThrow(AIServiceError);
  });

  it("lança AIServiceError quando a API externa retorna HTTP 500", async () => {
    process.env.OPENAI_API_KEY = "sk-test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("Upstream error", { status: 500 }));

    await expect(analyzeResume("Currículo", "Dev", "Descrição")).rejects.toThrow(AIServiceError);
  });
});

describe("generateCoverLetter", () => {
  it("retorna carta de demonstração sem chave de API", async () => {
    delete process.env.OPENAI_API_KEY;
    const content = await generateCoverLetter({
      candidateName: "Carlos",
      jobTitle: "Tech Lead",
      resumeText: "Currículo",
      jobDescription: "Vaga",
    });

    expect(content).toContain("[MODO DEMO]");
    expect(content).toContain("Carlos");
  });

  it("retorna conteúdo da API quando OPENAI_API_KEY está configurada", async () => {
    process.env.OPENAI_API_KEY = "sk-test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ choices: [{ message: { content: "Carta personalizada gerada." } }] }),
        { status: 200 },
      ),
    );

    const content = await generateCoverLetter({
      candidateName: "Carlos",
      jobTitle: "Tech Lead",
      resumeText: "Currículo",
      jobDescription: "Vaga",
    });

    expect(content).toBe("Carta personalizada gerada.");
  });
});
````

## File: src/lib/db.ts
````typescript
import { PrismaClient } from "@prisma/client";

// Evita criar várias conexões durante o hot-reload em desenvolvimento
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
````

## File: src/lib/heuristic.test.ts
````typescript
import { describe, expect, it } from "vitest";
import { buildDemoCoverLetter, heuristicAnalysis, tokenize } from "./heuristic";

describe("tokenize", () => {
  it("normaliza para minúsculas e preserva tecnologias como c++, node.js e c#", () => {
    const tokens = tokenize("Experiência com TypeScript, Node.js, C++ e C#.");
    expect(tokens).toContain("typescript");
    expect(tokens).toContain("node.js");
    expect(tokens).toContain("c++");
    expect(tokens).toContain("c#");
  });
});

describe("heuristicAnalysis", () => {
  it("calcula compatibilidade parcial e limita missingKeywords a 10 itens", () => {
    const job =
      "typescript react nextjs prisma postgresql docker kubernetes aws redis graphql kafka elasticsearch terraform";
    const resume = "Desenvolvedor com experiência em TypeScript e React.";

    const result = heuristicAnalysis(resume, job);

    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThan(100);
    expect(result.summary).toContain("[MODO DEMO]");
    expect(result.missingKeywords.length).toBeLessThanOrEqual(10);
    expect(result.strengths.some((s) => s.includes("typescript"))).toBe(true);
  });

  it("retorna score 100 quando todos os termos relevantes estão no currículo", () => {
    const job = "typescript prisma";
    const resume = "Experiência sólida com TypeScript e Prisma.";

    const result = heuristicAnalysis(resume, job);
    expect(result.score).toBe(100);
    expect(result.missingKeywords).toEqual([]);
  });

  it("retorna score 0 quando não há termos relevantes na vaga", () => {
    const result = heuristicAnalysis("Currículo qualquer", "para com sem");
    expect(result.score).toBe(0);
  });
});

describe("buildDemoCoverLetter", () => {
  it("inclui nome do candidato, vaga e aviso de modo demo", () => {
    const letter = buildDemoCoverLetter("Ana Souza", "Engenheira de Software");
    expect(letter).toContain("Ana Souza");
    expect(letter).toContain("Engenheira de Software");
    expect(letter).toContain("[MODO DEMO]");
  });
});
````

## File: src/lib/heuristic.ts
````typescript
import type { AnalysisResult } from "./validators";

const STOPWORDS = new Set(
  "para como com sem uma umas uns que dos das nos nas pelo pela pelos pelas sobre entre será sera ser são sao está esta você voce nossa nosso nossos nossas seus suas sua seu mais muito também tambem experiência experiencia conhecimento conhecimentos vaga empresa time equipe trabalho trabalhar desejável desejavel requisitos atividades responsabilidades anos the and with for you our will have".split(
    " ",
  ),
);

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-zà-ú0-9#+.]{3,}/gi) ?? []).map((w) => w.replace(/\.$/, ""));
}

export function heuristicAnalysis(resumeText: string, jobDescription: string): AnalysisResult {
  const resumeWords = new Set(tokenize(resumeText));
  const freq = new Map<string, number>();
  for (const word of tokenize(jobDescription)) {
    if (STOPWORDS.has(word) || word.length < 3) continue;
    freq.set(word, (freq.get(word) ?? 0) + 1);
  }

  const keywords = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);

  const found = keywords.filter((k) => resumeWords.has(k));
  const missing = keywords.filter((k) => !resumeWords.has(k));
  const score = keywords.length ? Math.round((found.length / keywords.length) * 100) : 0;

  return {
    score,
    summary: `[MODO DEMO] Seu currículo contém ${found.length} de ${keywords.length} termos relevantes da vaga. Configure OPENAI_API_KEY para uma análise completa com IA.`,
    strengths: found.slice(0, 5).map((k) => `Menciona "${k}", termo presente na vaga`),
    weaknesses: missing.slice(0, 3).map((k) => `Não menciona "${k}"`),
    missingKeywords: missing.slice(0, 10),
    suggestions: [
      "Inclua as palavras-chave ausentes onde houver experiência real com elas.",
      "Use verbos de ação e resultados mensuráveis (ex.: 'reduzi o tempo de resposta em 30%').",
      "Evite tabelas e colunas: muitos ATS não leem esse tipo de formatação.",
    ],
  };
}

export function buildDemoCoverLetter(candidateName: string, jobTitle: string): string {
  return `Prezados(as),

Meu nome é ${candidateName} e gostaria de me candidatar à vaga de ${jobTitle}.

[MODO DEMO] Configure a variável OPENAI_API_KEY para gerar uma carta de apresentação personalizada com IA, baseada no seu currículo e na descrição da vaga.

Atenciosamente,
${candidateName}`;
}
````

## File: src/lib/json.test.ts
````typescript
import { describe, expect, it } from "vitest";
import { parseStringArray } from "./json";

describe("parseStringArray", () => {
  it("retorna array de strings quando JSON é válido", () => {
    expect(parseStringArray('["TypeScript", "Prisma"]')).toEqual(["TypeScript", "Prisma"]);
  });

  it("filtra valores que não são strings", () => {
    expect(parseStringArray('["ok", 123, null, "valido"]')).toEqual(["ok", "valido"]);
  });

  it("retorna array vazio para JSON inválido ou objeto", () => {
    expect(parseStringArray("{invalido")).toEqual([]);
    expect(parseStringArray('{"a": 1}')).toEqual([]);
  });
});
````

## File: src/lib/json.ts
````typescript
export function parseStringArray(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}
````

## File: src/lib/plans.test.ts
````typescript
import { afterEach, describe, expect, it } from "vitest";
import { isPlanSimulationAllowed } from "./plans";
import { startOfCurrentMonth } from "./usage";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("isPlanSimulationAllowed", () => {
  it("permite fora de produção", () => {
    process.env = { ...originalEnv, NODE_ENV: "development" };
    delete process.env.ALLOW_PLAN_SIMULATION;
    expect(isPlanSimulationAllowed()).toBe(true);
  });

  it("bloqueia em produção por padrão e libera com ALLOW_PLAN_SIMULATION=true", () => {
    process.env = { ...originalEnv, NODE_ENV: "production" };
    delete process.env.ALLOW_PLAN_SIMULATION;
    expect(isPlanSimulationAllowed()).toBe(false);

    process.env.ALLOW_PLAN_SIMULATION = "true";
    expect(isPlanSimulationAllowed()).toBe(true);
  });
});

describe("startOfCurrentMonth", () => {
  it("calcula o primeiro dia do mês em UTC", () => {
    const date = new Date("2026-12-16T23:59:59.000Z");
    expect(startOfCurrentMonth(date).toISOString()).toBe("2026-12-01T00:00:00.000Z");
  });
});
````

## File: src/lib/plans.ts
````typescript
export type Plan = "FREE" | "PRO";

export const FREE_MONTHLY_LIMIT = 3;

export function isPlanSimulationAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_PLAN_SIMULATION === "true";
}
````

## File: src/lib/prompts.ts
````typescript
export const PROMPTS_VERSION = "1.0.0";

export const ANALYSIS_SYSTEM_PROMPT = `Você é um recrutador técnico sênior e especialista em sistemas ATS (Applicant Tracking System).
Analise o currículo em relação à vaga e responda APENAS com um JSON válido no formato:
{
  "score": number (0-100, compatibilidade do currículo com a vaga),
  "summary": string (2-3 frases com o diagnóstico geral),
  "strengths": string[] (3-5 pontos fortes do currículo PARA ESTA VAGA),
  "weaknesses": string[] (3-5 pontos fracos ou lacunas),
  "missingKeywords": string[] (até 10 palavras-chave/tecnologias importantes da vaga ausentes no currículo),
  "suggestions": string[] (3-6 sugestões práticas e específicas de reescrita)
}
Responda em português do Brasil. Seja específico e honesto; não invente experiências.`;

export const COVER_LETTER_SYSTEM_PROMPT =
  "Você escreve cartas de apresentação profissionais em português do Brasil. Use no máximo 300 palavras, tom confiante e natural, conecte experiências REAIS do currículo aos requisitos da vaga. Não invente fatos. Retorne apenas o texto da carta.";

export function buildAnalysisUserPrompt(
  jobTitle: string,
  jobDescription: string,
  resumeText: string,
): string {
  return `VAGA: ${jobTitle}\n\nDESCRIÇÃO DA VAGA:\n${jobDescription}\n\nCURRÍCULO:\n${resumeText}`;
}

export function buildCoverLetterUserPrompt(params: {
  candidateName: string;
  jobTitle: string;
  resumeText: string;
  jobDescription: string;
}): string {
  const { candidateName, jobTitle, resumeText, jobDescription } = params;
  return `Candidato: ${candidateName}\nVaga: ${jobTitle}\n\nDESCRIÇÃO DA VAGA:\n${jobDescription}\n\nCURRÍCULO:\n${resumeText}`;
}
````

## File: src/lib/session.test.ts
````typescript
import { afterEach, describe, expect, it } from "vitest";
import { signSessionToken, verifySessionToken } from "./session";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("session JWT", () => {
  it("gera e valida token de sessão retornando o userId", async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      JWT_SECRET: "segredo-de-teste-com-mais-de-32-caracteres",
    };

    const token = await signSessionToken("user_123");
    const userId = await verifySessionToken(token);

    expect(userId).toBe("user_123");
  });

  it("retorna null para token inválido ou adulterado", async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      JWT_SECRET: "segredo-de-teste-com-mais-de-32-caracteres",
    };

    expect(await verifySessionToken("token.invalido.aqui")).toBeNull();
  });

  it("exige JWT_SECRET com pelo menos 32 caracteres em produção", async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "production",
      JWT_SECRET: "curto",
    };

    await expect(signSessionToken("user_123")).rejects.toThrow("JWT_SECRET");
  });
});
````

## File: src/lib/validators.test.ts
````typescript
import { describe, expect, it } from "vitest";
import {
  aiAnalysisSchema,
  analyzeSchema,
  firstZodError,
  loginSchema,
  registerSchema,
} from "./validators";

describe("registerSchema", () => {
  it("aceita dados válidos e normaliza o e-mail", () => {
    const result = registerSchema.safeParse({
      name: "  Maria Silva  ",
      email: "  MARIA@Example.COM ",
      password: "Password123",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Maria Silva");
      expect(result.data.email).toBe("maria@example.com");
    }
  });

  it("rejeita senha com menos de 8 caracteres", () => {
    const result = registerSchema.safeParse({
      name: "Maria",
      email: "maria@example.com",
      password: "123",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(firstZodError(result.error)).toContain("8 caracteres");
    }
  });
});

describe("loginSchema", () => {
  it("rejeita e-mail inválido", () => {
    const result = loginSchema.safeParse({ email: "invalido", password: "abc" });
    expect(result.success).toBe(false);
  });
});

describe("analyzeSchema", () => {
  it("exige tamanho mínimo de currículo e descrição da vaga", () => {
    const result = analyzeSchema.safeParse({
      jobTitle: "Dev",
      resumeText: "curto",
      jobDescription: "curto",
    });
    expect(result.success).toBe(false);
  });

  it("aceita entrada dentro dos limites", () => {
    const result = analyzeSchema.safeParse({
      jobTitle: "Desenvolvedor Backend",
      resumeText: "a".repeat(200),
      jobDescription: "b".repeat(50),
    });
    expect(result.success).toBe(true);
  });
});

describe("aiAnalysisSchema", () => {
  it("faz coerção, arredondamento e clamp de score entre 0 e 100", () => {
    const high = aiAnalysisSchema.parse({ score: "135.7", summary: "Bom perfil" });
    const low = aiAnalysisSchema.parse({ score: -12, summary: "Baixa aderência" });

    expect(high.score).toBe(100);
    expect(low.score).toBe(0);
    expect(high.strengths).toEqual([]);
    expect(high.missingKeywords).toEqual([]);
  });
});
````

## File: src/lib/validators.ts
````typescript
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto").max(80),
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  password: z.string().min(1, "Informe a senha"),
});

export const analyzeSchema = z.object({
  jobTitle: z.string().trim().min(2, "Informe o título da vaga").max(120),
  resumeText: z
    .string()
    .trim()
    .min(200, "Cole o currículo completo (mínimo 200 caracteres)")
    .max(15000, "Currículo muito longo (máx. 15.000 caracteres)"),
  jobDescription: z
    .string()
    .trim()
    .min(50, "Cole a descrição da vaga (mínimo 50 caracteres)")
    .max(8000, "Descrição muito longa (máx. 8.000 caracteres)"),
});

export const coverLetterSchema = z.object({
  analysisId: z.string().min(1),
});

export const planSchema = z.object({
  plan: z.enum(["FREE", "PRO"]),
});

// Schema da resposta da IA — nunca confie cegamente no JSON retornado pelo modelo
export const aiAnalysisSchema = z.object({
  score: z.coerce.number().transform((n) => Math.max(0, Math.min(100, Math.round(n)))),
  summary: z.string(),
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
  missingKeywords: z.array(z.string()).default([]),
  suggestions: z.array(z.string()).default([]),
});

export type AnalysisResult = z.infer<typeof aiAnalysisSchema>;

export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Dados inválidos";
}
````

## File: src/middleware.ts
````typescript
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const userId = token ? await verifySessionToken(token) : null;
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/dashboard") && !userId) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if ((pathname === "/login" || pathname === "/register") && userId) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/login", "/register"] };
````

## File: .eslintrc.json
````json
{ "extends": "next/core-web-vitals" }
````

## File: .gitignore
````
node_modules
.next
.env
*.db
*.db-journal
next-env.d.ts
.DS_Store
````

## File: next.config.mjs
````javascript
/** @type {import('next').NextConfig} */
const nextConfig = {};
export default nextConfig;
````

## File: postcss.config.mjs
````javascript
export default { plugins: { tailwindcss: {}, autoprefixer: {} } };
````

## File: tailwind.config.ts
````typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#eef2ff", 500: "#6366f1", 600: "#4f46e5", 700: "#4338ca" },
      },
    },
  },
  plugins: [],
};
export default config;
````

## File: tsconfig.json
````json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
````

## File: tsconfig.tsbuildinfo
````
{"fileNames":["./node_modules/typescript/lib/lib.es5.d.ts","./node_modules/typescript/lib/lib.es2015.d.ts","./node_modules/typescript/lib/lib.es2016.d.ts","./node_modules/typescript/lib/lib.es2017.d.ts","./node_modules/typescript/lib/lib.es2018.d.ts","./node_modules/typescript/lib/lib.es2019.d.ts","./node_modules/typescript/lib/lib.es2020.d.ts","./node_modules/typescript/lib/lib.es2021.d.ts","./node_modules/typescript/lib/lib.es2022.d.ts","./node_modules/typescript/lib/lib.es2023.d.ts","./node_modules/typescript/lib/lib.es2024.d.ts","./node_modules/typescript/lib/lib.esnext.d.ts","./node_modules/typescript/lib/lib.dom.d.ts","./node_modules/typescript/lib/lib.dom.iterable.d.ts","./node_modules/typescript/lib/lib.es2015.core.d.ts","./node_modules/typescript/lib/lib.es2015.collection.d.ts","./node_modules/typescript/lib/lib.es2015.generator.d.ts","./node_modules/typescript/lib/lib.es2015.iterable.d.ts","./node_modules/typescript/lib/lib.es2015.promise.d.ts","./node_modules/typescript/lib/lib.es2015.proxy.d.ts","./node_modules/typescript/lib/lib.es2015.reflect.d.ts","./node_modules/typescript/lib/lib.es2015.symbol.d.ts","./node_modules/typescript/lib/lib.es2015.symbol.wellknown.d.ts","./node_modules/typescript/lib/lib.es2016.array.include.d.ts","./node_modules/typescript/lib/lib.es2016.intl.d.ts","./node_modules/typescript/lib/lib.es2017.arraybuffer.d.ts","./node_modules/typescript/lib/lib.es2017.date.d.ts","./node_modules/typescript/lib/lib.es2017.object.d.ts","./node_modules/typescript/lib/lib.es2017.sharedmemory.d.ts","./node_modules/typescript/lib/lib.es2017.string.d.ts","./node_modules/typescript/lib/lib.es2017.intl.d.ts","./node_modules/typescript/lib/lib.es2017.typedarrays.d.ts","./node_modules/typescript/lib/lib.es2018.asyncgenerator.d.ts","./node_modules/typescript/lib/lib.es2018.asynciterable.d.ts","./node_modules/typescript/lib/lib.es2018.intl.d.ts","./node_modules/typescript/lib/lib.es2018.promise.d.ts","./node_modules/typescript/lib/lib.es2018.regexp.d.ts","./node_modules/typescript/lib/lib.es2019.array.d.ts","./node_modules/typescript/lib/lib.es2019.object.d.ts","./node_modules/typescript/lib/lib.es2019.string.d.ts","./node_modules/typescript/lib/lib.es2019.symbol.d.ts","./node_modules/typescript/lib/lib.es2019.intl.d.ts","./node_modules/typescript/lib/lib.es2020.bigint.d.ts","./node_modules/typescript/lib/lib.es2020.date.d.ts","./node_modules/typescript/lib/lib.es2020.promise.d.ts","./node_modules/typescript/lib/lib.es2020.sharedmemory.d.ts","./node_modules/typescript/lib/lib.es2020.string.d.ts","./node_modules/typescript/lib/lib.es2020.symbol.wellknown.d.ts","./node_modules/typescript/lib/lib.es2020.intl.d.ts","./node_modules/typescript/lib/lib.es2020.number.d.ts","./node_modules/typescript/lib/lib.es2021.promise.d.ts","./node_modules/typescript/lib/lib.es2021.string.d.ts","./node_modules/typescript/lib/lib.es2021.weakref.d.ts","./node_modules/typescript/lib/lib.es2021.intl.d.ts","./node_modules/typescript/lib/lib.es2022.array.d.ts","./node_modules/typescript/lib/lib.es2022.error.d.ts","./node_modules/typescript/lib/lib.es2022.intl.d.ts","./node_modules/typescript/lib/lib.es2022.object.d.ts","./node_modules/typescript/lib/lib.es2022.string.d.ts","./node_modules/typescript/lib/lib.es2022.regexp.d.ts","./node_modules/typescript/lib/lib.es2023.array.d.ts","./node_modules/typescript/lib/lib.es2023.collection.d.ts","./node_modules/typescript/lib/lib.es2023.intl.d.ts","./node_modules/typescript/lib/lib.es2024.arraybuffer.d.ts","./node_modules/typescript/lib/lib.es2024.collection.d.ts","./node_modules/typescript/lib/lib.es2024.object.d.ts","./node_modules/typescript/lib/lib.es2024.promise.d.ts","./node_modules/typescript/lib/lib.es2024.regexp.d.ts","./node_modules/typescript/lib/lib.es2024.sharedmemory.d.ts","./node_modules/typescript/lib/lib.es2024.string.d.ts","./node_modules/typescript/lib/lib.esnext.array.d.ts","./node_modules/typescript/lib/lib.esnext.collection.d.ts","./node_modules/typescript/lib/lib.esnext.intl.d.ts","./node_modules/typescript/lib/lib.esnext.disposable.d.ts","./node_modules/typescript/lib/lib.esnext.promise.d.ts","./node_modules/typescript/lib/lib.esnext.decorators.d.ts","./node_modules/typescript/lib/lib.esnext.iterator.d.ts","./node_modules/typescript/lib/lib.esnext.float16.d.ts","./node_modules/typescript/lib/lib.esnext.error.d.ts","./node_modules/typescript/lib/lib.esnext.sharedmemory.d.ts","./node_modules/typescript/lib/lib.decorators.d.ts","./node_modules/typescript/lib/lib.decorators.legacy.d.ts","./node_modules/source-map-js/source-map.d.ts","./node_modules/postcss/lib/previous-map.d.ts","./node_modules/postcss/lib/input.d.ts","./node_modules/postcss/lib/css-syntax-error.d.ts","./node_modules/postcss/lib/declaration.d.ts","./node_modules/postcss/lib/root.d.ts","./node_modules/postcss/lib/warning.d.ts","./node_modules/postcss/lib/lazy-result.d.ts","./node_modules/postcss/lib/no-work-result.d.ts","./node_modules/postcss/lib/processor.d.ts","./node_modules/postcss/lib/result.d.ts","./node_modules/postcss/lib/document.d.ts","./node_modules/postcss/lib/rule.d.ts","./node_modules/postcss/lib/node.d.ts","./node_modules/postcss/lib/comment.d.ts","./node_modules/postcss/lib/container.d.ts","./node_modules/postcss/lib/at-rule.d.ts","./node_modules/postcss/lib/list.d.ts","./node_modules/postcss/lib/postcss.d.ts","./node_modules/postcss/lib/postcss.d.mts","./node_modules/tailwindcss/types/generated/corepluginlist.d.ts","./node_modules/tailwindcss/types/generated/colors.d.ts","./node_modules/tailwindcss/types/config.d.ts","./node_modules/tailwindcss/types/index.d.ts","./tailwind.config.ts","./node_modules/@types/node/compatibility/disposable.d.ts","./node_modules/@types/node/compatibility/indexable.d.ts","./node_modules/@types/node/compatibility/iterators.d.ts","./node_modules/@types/node/compatibility/index.d.ts","./node_modules/@types/node/globals.typedarray.d.ts","./node_modules/@types/node/buffer.buffer.d.ts","./node_modules/@types/node/globals.d.ts","./node_modules/@types/node/web-globals/abortcontroller.d.ts","./node_modules/@types/node/web-globals/domexception.d.ts","./node_modules/@types/node/web-globals/events.d.ts","./node_modules/undici-types/header.d.ts","./node_modules/undici-types/readable.d.ts","./node_modules/undici-types/file.d.ts","./node_modules/undici-types/fetch.d.ts","./node_modules/undici-types/formdata.d.ts","./node_modules/undici-types/connector.d.ts","./node_modules/undici-types/client.d.ts","./node_modules/undici-types/errors.d.ts","./node_modules/undici-types/dispatcher.d.ts","./node_modules/undici-types/global-dispatcher.d.ts","./node_modules/undici-types/global-origin.d.ts","./node_modules/undici-types/pool-stats.d.ts","./node_modules/undici-types/pool.d.ts","./node_modules/undici-types/handlers.d.ts","./node_modules/undici-types/balanced-pool.d.ts","./node_modules/undici-types/agent.d.ts","./node_modules/undici-types/mock-interceptor.d.ts","./node_modules/undici-types/mock-agent.d.ts","./node_modules/undici-types/mock-client.d.ts","./node_modules/undici-types/mock-pool.d.ts","./node_modules/undici-types/mock-errors.d.ts","./node_modules/undici-types/proxy-agent.d.ts","./node_modules/undici-types/env-http-proxy-agent.d.ts","./node_modules/undici-types/retry-handler.d.ts","./node_modules/undici-types/retry-agent.d.ts","./node_modules/undici-types/api.d.ts","./node_modules/undici-types/interceptors.d.ts","./node_modules/undici-types/util.d.ts","./node_modules/undici-types/cookies.d.ts","./node_modules/undici-types/patch.d.ts","./node_modules/undici-types/websocket.d.ts","./node_modules/undici-types/eventsource.d.ts","./node_modules/undici-types/filereader.d.ts","./node_modules/undici-types/diagnostics-channel.d.ts","./node_modules/undici-types/content-type.d.ts","./node_modules/undici-types/cache.d.ts","./node_modules/undici-types/index.d.ts","./node_modules/@types/node/web-globals/fetch.d.ts","./node_modules/@types/node/assert.d.ts","./node_modules/@types/node/assert/strict.d.ts","./node_modules/@types/node/async_hooks.d.ts","./node_modules/@types/node/buffer.d.ts","./node_modules/@types/node/child_process.d.ts","./node_modules/@types/node/cluster.d.ts","./node_modules/@types/node/console.d.ts","./node_modules/@types/node/constants.d.ts","./node_modules/@types/node/crypto.d.ts","./node_modules/@types/node/dgram.d.ts","./node_modules/@types/node/diagnostics_channel.d.ts","./node_modules/@types/node/dns.d.ts","./node_modules/@types/node/dns/promises.d.ts","./node_modules/@types/node/domain.d.ts","./node_modules/@types/node/events.d.ts","./node_modules/@types/node/fs.d.ts","./node_modules/@types/node/fs/promises.d.ts","./node_modules/@types/node/http.d.ts","./node_modules/@types/node/http2.d.ts","./node_modules/@types/node/https.d.ts","./node_modules/@types/node/inspector.generated.d.ts","./node_modules/@types/node/module.d.ts","./node_modules/@types/node/net.d.ts","./node_modules/@types/node/os.d.ts","./node_modules/@types/node/path.d.ts","./node_modules/@types/node/perf_hooks.d.ts","./node_modules/@types/node/process.d.ts","./node_modules/@types/node/punycode.d.ts","./node_modules/@types/node/querystring.d.ts","./node_modules/@types/node/readline.d.ts","./node_modules/@types/node/readline/promises.d.ts","./node_modules/@types/node/repl.d.ts","./node_modules/@types/node/sea.d.ts","./node_modules/@types/node/stream.d.ts","./node_modules/@types/node/stream/promises.d.ts","./node_modules/@types/node/stream/consumers.d.ts","./node_modules/@types/node/stream/web.d.ts","./node_modules/@types/node/string_decoder.d.ts","./node_modules/@types/node/test.d.ts","./node_modules/@types/node/timers.d.ts","./node_modules/@types/node/timers/promises.d.ts","./node_modules/@types/node/tls.d.ts","./node_modules/@types/node/trace_events.d.ts","./node_modules/@types/node/tty.d.ts","./node_modules/@types/node/url.d.ts","./node_modules/@types/node/util.d.ts","./node_modules/@types/node/v8.d.ts","./node_modules/@types/node/vm.d.ts","./node_modules/@types/node/wasi.d.ts","./node_modules/@types/node/worker_threads.d.ts","./node_modules/@types/node/zlib.d.ts","./node_modules/@types/node/index.d.ts","./node_modules/@types/estree/index.d.ts","./node_modules/rollup/dist/rollup.d.ts","./node_modules/rollup/dist/parseast.d.ts","./node_modules/vite/types/hmrpayload.d.ts","./node_modules/vite/types/customevent.d.ts","./node_modules/vite/types/hot.d.ts","./node_modules/vite/dist/node/types.d-agj9qkwt.d.ts","./node_modules/esbuild/lib/main.d.ts","./node_modules/vite/dist/node/runtime.d.ts","./node_modules/vite/types/importglob.d.ts","./node_modules/vite/types/metadata.d.ts","./node_modules/vite/dist/node/index.d.ts","./node_modules/@vitest/pretty-format/dist/index.d.ts","./node_modules/@vitest/utils/dist/types.d.ts","./node_modules/@vitest/utils/dist/helpers.d.ts","./node_modules/tinyrainbow/dist/index-c1cfc5e9.d.ts","./node_modules/tinyrainbow/dist/node.d.ts","./node_modules/@vitest/utils/dist/index.d.ts","./node_modules/@vitest/runner/dist/tasks-3znpj1lr.d.ts","./node_modules/@vitest/utils/dist/types-bxe-2udy.d.ts","./node_modules/@vitest/utils/dist/diff.d.ts","./node_modules/@vitest/runner/dist/types.d.ts","./node_modules/@vitest/utils/dist/error.d.ts","./node_modules/@vitest/runner/dist/index.d.ts","./node_modules/vitest/dist/chunks/environment.looobwuu.d.ts","./node_modules/@vitest/snapshot/dist/environment-ddx0edty.d.ts","./node_modules/@vitest/snapshot/dist/rawsnapshot-cpnkto81.d.ts","./node_modules/@vitest/snapshot/dist/index.d.ts","./node_modules/@vitest/snapshot/dist/environment.d.ts","./node_modules/vitest/dist/chunks/config.cy0c388z.d.ts","./node_modules/vite-node/dist/trace-mapping.d-dlvdeqop.d.ts","./node_modules/vite-node/dist/index-z0r8hvru.d.ts","./node_modules/vite-node/dist/index.d.ts","./node_modules/@vitest/utils/dist/source-map.d.ts","./node_modules/vite-node/dist/client.d.ts","./node_modules/vite-node/dist/server.d.ts","./node_modules/@vitest/runner/dist/utils.d.ts","./node_modules/tinybench/dist/index.d.ts","./node_modules/vitest/dist/chunks/benchmark.geerunq4.d.ts","./node_modules/@vitest/snapshot/dist/manager.d.ts","./node_modules/vitest/dist/chunks/reporters.nr4dxcka.d.ts","./node_modules/vitest/dist/chunks/vite.czkp4x9w.d.ts","./node_modules/vitest/dist/config.d.ts","./node_modules/vitest/config.d.ts","./vitest.config.ts","./node_modules/next/dist/compiled/webpack/webpack.d.ts","./node_modules/next/dist/server/config.d.ts","./node_modules/next/dist/lib/load-custom-routes.d.ts","./node_modules/next/dist/shared/lib/image-config.d.ts","./node_modules/next/dist/build/webpack/plugins/subresource-integrity-plugin.d.ts","./node_modules/@types/react/global.d.ts","./node_modules/csstype/index.d.ts","./node_modules/@types/prop-types/index.d.ts","./node_modules/@types/react/index.d.ts","./node_modules/next/dist/server/get-page-files.d.ts","./node_modules/@types/react/canary.d.ts","./node_modules/@types/react/experimental.d.ts","./node_modules/@types/react-dom/index.d.ts","./node_modules/@types/react-dom/canary.d.ts","./node_modules/@types/react-dom/experimental.d.ts","./node_modules/next/dist/server/base-http/index.d.ts","./node_modules/next/dist/server/api-utils/index.d.ts","./node_modules/next/dist/server/node-environment.d.ts","./node_modules/next/dist/server/require-hook.d.ts","./node_modules/next/dist/server/node-polyfill-crypto.d.ts","./node_modules/next/dist/lib/page-types.d.ts","./node_modules/next/dist/build/analysis/get-page-static-info.d.ts","./node_modules/next/dist/build/webpack/loaders/get-module-build-info.d.ts","./node_modules/next/dist/build/webpack/plugins/middleware-plugin.d.ts","./node_modules/next/dist/server/lib/revalidate.d.ts","./node_modules/next/dist/server/render-result.d.ts","./node_modules/next/dist/server/body-streams.d.ts","./node_modules/next/dist/server/future/route-kind.d.ts","./node_modules/next/dist/server/future/route-definitions/route-definition.d.ts","./node_modules/next/dist/server/future/route-matches/route-match.d.ts","./node_modules/next/dist/client/components/app-router-headers.d.ts","./node_modules/next/dist/server/request-meta.d.ts","./node_modules/next/dist/server/future/helpers/i18n-provider.d.ts","./node_modules/next/dist/server/web/next-url.d.ts","./node_modules/next/dist/compiled/@edge-runtime/cookies/index.d.ts","./node_modules/next/dist/server/web/spec-extension/cookies.d.ts","./node_modules/next/dist/server/web/spec-extension/response.d.ts","./node_modules/next/dist/server/web/types.d.ts","./node_modules/next/dist/lib/setup-exception-listeners.d.ts","./node_modules/next/dist/lib/constants.d.ts","./node_modules/next/dist/build/index.d.ts","./node_modules/next/dist/build/webpack/plugins/pages-manifest-plugin.d.ts","./node_modules/next/dist/shared/lib/router/utils/route-regex.d.ts","./node_modules/next/dist/shared/lib/router/utils/route-matcher.d.ts","./node_modules/next/dist/shared/lib/router/utils/parse-url.d.ts","./node_modules/next/dist/server/base-http/node.d.ts","./node_modules/next/dist/server/font-utils.d.ts","./node_modules/next/dist/build/webpack/plugins/flight-manifest-plugin.d.ts","./node_modules/next/dist/server/future/route-modules/route-module.d.ts","./node_modules/next/dist/shared/lib/deep-readonly.d.ts","./node_modules/next/dist/server/load-components.d.ts","./node_modules/next/dist/shared/lib/router/utils/middleware-route-matcher.d.ts","./node_modules/next/dist/build/webpack/plugins/next-font-manifest-plugin.d.ts","./node_modules/next/dist/server/future/route-definitions/locale-route-definition.d.ts","./node_modules/next/dist/server/future/route-definitions/pages-route-definition.d.ts","./node_modules/next/dist/shared/lib/mitt.d.ts","./node_modules/next/dist/client/with-router.d.ts","./node_modules/next/dist/client/router.d.ts","./node_modules/next/dist/client/route-loader.d.ts","./node_modules/next/dist/client/page-loader.d.ts","./node_modules/next/dist/shared/lib/bloom-filter.d.ts","./node_modules/next/dist/shared/lib/router/router.d.ts","./node_modules/next/dist/shared/lib/router-context.shared-runtime.d.ts","./node_modules/next/dist/shared/lib/loadable-context.shared-runtime.d.ts","./node_modules/next/dist/shared/lib/loadable.shared-runtime.d.ts","./node_modules/next/dist/shared/lib/image-config-context.shared-runtime.d.ts","./node_modules/next/dist/shared/lib/hooks-client-context.shared-runtime.d.ts","./node_modules/next/dist/shared/lib/head-manager-context.shared-runtime.d.ts","./node_modules/next/dist/server/future/route-definitions/app-page-route-definition.d.ts","./node_modules/next/dist/shared/lib/modern-browserslist-target.d.ts","./node_modules/next/dist/shared/lib/constants.d.ts","./node_modules/next/dist/build/webpack/loaders/metadata/types.d.ts","./node_modules/next/dist/build/page-extensions-type.d.ts","./node_modules/next/dist/build/webpack/loaders/next-app-loader.d.ts","./node_modules/next/dist/server/lib/app-dir-module.d.ts","./node_modules/next/dist/server/response-cache/types.d.ts","./node_modules/next/dist/server/response-cache/index.d.ts","./node_modules/next/dist/server/lib/incremental-cache/index.d.ts","./node_modules/next/dist/client/components/hooks-server-context.d.ts","./node_modules/next/dist/server/app-render/dynamic-rendering.d.ts","./node_modules/next/dist/client/components/static-generation-async-storage-instance.d.ts","./node_modules/next/dist/client/components/static-generation-async-storage.external.d.ts","./node_modules/next/dist/server/web/spec-extension/adapters/request-cookies.d.ts","./node_modules/next/dist/server/async-storage/draft-mode-provider.d.ts","./node_modules/next/dist/server/web/spec-extension/adapters/headers.d.ts","./node_modules/next/dist/client/components/request-async-storage-instance.d.ts","./node_modules/next/dist/client/components/request-async-storage.external.d.ts","./node_modules/next/dist/server/app-render/create-error-handler.d.ts","./node_modules/next/dist/server/app-render/app-render.d.ts","./node_modules/next/dist/shared/lib/server-inserted-html.shared-runtime.d.ts","./node_modules/next/dist/shared/lib/amp-context.shared-runtime.d.ts","./node_modules/next/dist/server/future/route-modules/app-page/vendored/contexts/entrypoints.d.ts","./node_modules/next/dist/server/future/route-modules/app-page/module.compiled.d.ts","./node_modules/@types/react/jsx-runtime.d.ts","./node_modules/next/dist/client/components/error-boundary.d.ts","./node_modules/next/dist/client/components/router-reducer/create-initial-router-state.d.ts","./node_modules/next/dist/client/components/app-router.d.ts","./node_modules/next/dist/client/components/layout-router.d.ts","./node_modules/next/dist/client/components/render-from-template-context.d.ts","./node_modules/next/dist/client/components/action-async-storage-instance.d.ts","./node_modules/next/dist/client/components/action-async-storage.external.d.ts","./node_modules/next/dist/client/components/client-page.d.ts","./node_modules/next/dist/client/components/search-params.d.ts","./node_modules/next/dist/client/components/not-found-boundary.d.ts","./node_modules/next/dist/server/app-render/rsc/preloads.d.ts","./node_modules/next/dist/server/app-render/rsc/postpone.d.ts","./node_modules/next/dist/server/app-render/rsc/taint.d.ts","./node_modules/next/dist/server/app-render/entry-base.d.ts","./node_modules/next/dist/build/templates/app-page.d.ts","./node_modules/next/dist/server/future/route-modules/app-page/module.d.ts","./node_modules/next/dist/server/lib/builtin-request-context.d.ts","./node_modules/next/dist/server/app-render/types.d.ts","./node_modules/next/dist/client/components/router-reducer/fetch-server-response.d.ts","./node_modules/next/dist/client/components/router-reducer/router-reducer-types.d.ts","./node_modules/next/dist/shared/lib/app-router-context.shared-runtime.d.ts","./node_modules/next/dist/server/future/route-modules/pages/vendored/contexts/entrypoints.d.ts","./node_modules/next/dist/server/future/route-modules/pages/module.compiled.d.ts","./node_modules/next/dist/build/templates/pages.d.ts","./node_modules/next/dist/server/future/route-modules/pages/module.d.ts","./node_modules/next/dist/server/render.d.ts","./node_modules/next/dist/server/future/route-definitions/pages-api-route-definition.d.ts","./node_modules/next/dist/server/future/route-matches/pages-api-route-match.d.ts","./node_modules/next/dist/server/future/route-matchers/route-matcher.d.ts","./node_modules/next/dist/server/future/route-matcher-providers/route-matcher-provider.d.ts","./node_modules/next/dist/server/future/route-matcher-managers/route-matcher-manager.d.ts","./node_modules/next/dist/server/future/normalizers/normalizer.d.ts","./node_modules/next/dist/server/future/normalizers/locale-route-normalizer.d.ts","./node_modules/next/dist/server/future/normalizers/request/pathname-normalizer.d.ts","./node_modules/next/dist/server/future/normalizers/request/suffix.d.ts","./node_modules/next/dist/server/future/normalizers/request/rsc.d.ts","./node_modules/next/dist/server/future/normalizers/request/prefix.d.ts","./node_modules/next/dist/server/future/normalizers/request/postponed.d.ts","./node_modules/next/dist/server/future/normalizers/request/action.d.ts","./node_modules/next/dist/server/future/normalizers/request/prefetch-rsc.d.ts","./node_modules/next/dist/server/future/normalizers/request/next-data.d.ts","./node_modules/next/dist/server/base-server.d.ts","./node_modules/next/dist/server/image-optimizer.d.ts","./node_modules/next/dist/server/next-server.d.ts","./node_modules/next/dist/lib/coalesced-function.d.ts","./node_modules/next/dist/server/lib/router-utils/types.d.ts","./node_modules/next/dist/trace/types.d.ts","./node_modules/next/dist/trace/trace.d.ts","./node_modules/next/dist/trace/shared.d.ts","./node_modules/next/dist/trace/index.d.ts","./node_modules/next/dist/build/load-jsconfig.d.ts","./node_modules/next/dist/build/webpack-config.d.ts","./node_modules/next/dist/build/webpack/plugins/define-env-plugin.d.ts","./node_modules/next/dist/build/swc/index.d.ts","./node_modules/next/dist/server/dev/parse-version-info.d.ts","./node_modules/next/dist/server/dev/hot-reloader-types.d.ts","./node_modules/next/dist/telemetry/storage.d.ts","./node_modules/next/dist/server/lib/types.d.ts","./node_modules/next/dist/server/lib/render-server.d.ts","./node_modules/next/dist/server/lib/router-server.d.ts","./node_modules/next/dist/shared/lib/router/utils/path-match.d.ts","./node_modules/next/dist/server/lib/router-utils/filesystem.d.ts","./node_modules/next/dist/server/lib/router-utils/setup-dev-bundler.d.ts","./node_modules/next/dist/server/lib/dev-bundler-service.d.ts","./node_modules/next/dist/server/dev/static-paths-worker.d.ts","./node_modules/next/dist/server/dev/next-dev-server.d.ts","./node_modules/next/dist/server/next.d.ts","./node_modules/next/dist/lib/metadata/types/alternative-urls-types.d.ts","./node_modules/next/dist/lib/metadata/types/extra-types.d.ts","./node_modules/next/dist/lib/metadata/types/metadata-types.d.ts","./node_modules/next/dist/lib/metadata/types/manifest-types.d.ts","./node_modules/next/dist/lib/metadata/types/opengraph-types.d.ts","./node_modules/next/dist/lib/metadata/types/twitter-types.d.ts","./node_modules/next/dist/lib/metadata/types/metadata-interface.d.ts","./node_modules/next/types/index.d.ts","./node_modules/next/dist/shared/lib/html-context.shared-runtime.d.ts","./node_modules/@next/env/dist/index.d.ts","./node_modules/next/dist/shared/lib/utils.d.ts","./node_modules/next/dist/server/config-shared.d.ts","./node_modules/next/dist/server/web/spec-extension/request.d.ts","./node_modules/next/dist/server/web/spec-extension/fetch-event.d.ts","./node_modules/next/dist/server/web/spec-extension/user-agent.d.ts","./node_modules/next/dist/compiled/@edge-runtime/primitives/url.d.ts","./node_modules/next/dist/server/web/spec-extension/image-response.d.ts","./node_modules/next/dist/compiled/@vercel/og/satori/index.d.ts","./node_modules/next/dist/compiled/@vercel/og/emoji/index.d.ts","./node_modules/next/dist/compiled/@vercel/og/types.d.ts","./node_modules/next/server.d.ts","./node_modules/jose/dist/types/types.d.ts","./node_modules/jose/dist/types/jwe/compact/decrypt.d.ts","./node_modules/jose/dist/types/jwe/flattened/decrypt.d.ts","./node_modules/jose/dist/types/jwe/general/decrypt.d.ts","./node_modules/jose/dist/types/jwe/general/encrypt.d.ts","./node_modules/jose/dist/types/jws/compact/verify.d.ts","./node_modules/jose/dist/types/jws/flattened/verify.d.ts","./node_modules/jose/dist/types/jws/general/verify.d.ts","./node_modules/jose/dist/types/jwt/verify.d.ts","./node_modules/jose/dist/types/jwt/decrypt.d.ts","./node_modules/jose/dist/types/jwt/produce.d.ts","./node_modules/jose/dist/types/jwe/compact/encrypt.d.ts","./node_modules/jose/dist/types/jwe/flattened/encrypt.d.ts","./node_modules/jose/dist/types/jws/compact/sign.d.ts","./node_modules/jose/dist/types/jws/flattened/sign.d.ts","./node_modules/jose/dist/types/jws/general/sign.d.ts","./node_modules/jose/dist/types/jwt/sign.d.ts","./node_modules/jose/dist/types/jwt/encrypt.d.ts","./node_modules/jose/dist/types/jwk/thumbprint.d.ts","./node_modules/jose/dist/types/jwk/embedded.d.ts","./node_modules/jose/dist/types/jwks/local.d.ts","./node_modules/jose/dist/types/jwks/remote.d.ts","./node_modules/jose/dist/types/jwt/unsecured.d.ts","./node_modules/jose/dist/types/key/export.d.ts","./node_modules/jose/dist/types/key/import.d.ts","./node_modules/jose/dist/types/util/decode_protected_header.d.ts","./node_modules/jose/dist/types/util/decode_jwt.d.ts","./node_modules/jose/dist/types/util/errors.d.ts","./node_modules/jose/dist/types/key/generate_key_pair.d.ts","./node_modules/jose/dist/types/key/generate_secret.d.ts","./node_modules/jose/dist/types/util/base64url.d.ts","./node_modules/jose/dist/types/util/runtime.d.ts","./node_modules/jose/dist/types/index.d.ts","./src/lib/session.ts","./src/middleware.ts","./node_modules/@prisma/client/runtime/library.d.ts","./node_modules/.prisma/client/index.d.ts","./node_modules/.prisma/client/default.d.ts","./node_modules/@prisma/client/default.d.ts","./src/lib/db.ts","./node_modules/next/dist/client/components/draft-mode.d.ts","./node_modules/next/dist/client/components/headers.d.ts","./node_modules/next/headers.d.ts","./src/lib/plans.ts","./src/lib/auth.ts","./src/lib/usage.ts","./node_modules/zod/v3/helpers/typealiases.d.cts","./node_modules/zod/v3/helpers/util.d.cts","./node_modules/zod/v3/index.d.cts","./node_modules/zod/v3/zoderror.d.cts","./node_modules/zod/v3/locales/en.d.cts","./node_modules/zod/v3/errors.d.cts","./node_modules/zod/v3/helpers/parseutil.d.cts","./node_modules/zod/v3/helpers/enumutil.d.cts","./node_modules/zod/v3/helpers/errorutil.d.cts","./node_modules/zod/v3/helpers/partialutil.d.cts","./node_modules/zod/v3/standard-schema.d.cts","./node_modules/zod/v3/types.d.cts","./node_modules/zod/v3/external.d.cts","./node_modules/zod/index.d.cts","./src/lib/validators.ts","./src/lib/heuristic.ts","./src/lib/prompts.ts","./src/lib/ai.ts","./src/app/api/analyze/route.ts","./node_modules/@types/bcryptjs/index.d.ts","./src/app/api/auth/login/route.ts","./src/app/api/auth/logout/route.ts","./src/app/api/auth/register/route.ts","./src/app/api/cover-letter/route.ts","./src/app/api/plan/route.ts","./node_modules/vitest/dist/chunks/worker.tn5kgiih.d.ts","./node_modules/vitest/dist/chunks/worker.b9fxpcac.d.ts","./node_modules/@vitest/expect/dist/chai.d.cts","./node_modules/@vitest/expect/dist/index.d.ts","./node_modules/@vitest/expect/index.d.ts","./node_modules/@vitest/spy/dist/index.d.ts","./node_modules/@vitest/mocker/dist/types-dzoqtgin.d.ts","./node_modules/@vitest/mocker/dist/index.d.ts","./node_modules/vitest/dist/chunks/mocker.crtm890j.d.ts","./node_modules/vitest/dist/chunks/suite.b2jumifp.d.ts","./node_modules/expect-type/dist/utils.d.ts","./node_modules/expect-type/dist/overloads.d.ts","./node_modules/expect-type/dist/branding.d.ts","./node_modules/expect-type/dist/messages.d.ts","./node_modules/expect-type/dist/index.d.ts","./node_modules/vitest/dist/index.d.ts","./src/lib/ai.test.ts","./src/lib/heuristic.test.ts","./src/lib/json.ts","./src/lib/json.test.ts","./src/lib/plans.test.ts","./src/lib/session.test.ts","./src/lib/validators.test.ts","./node_modules/next/dist/styled-jsx/types/css.d.ts","./node_modules/next/dist/styled-jsx/types/index.d.ts","./node_modules/next/dist/styled-jsx/types/macro.d.ts","./node_modules/next/dist/styled-jsx/types/style.d.ts","./node_modules/next/dist/styled-jsx/types/global.d.ts","./node_modules/next/dist/shared/lib/amp.d.ts","./node_modules/next/amp.d.ts","./node_modules/next/dist/pages/_app.d.ts","./node_modules/next/app.d.ts","./node_modules/next/dist/server/web/spec-extension/unstable-cache.d.ts","./node_modules/next/dist/server/web/spec-extension/revalidate.d.ts","./node_modules/next/dist/server/web/spec-extension/unstable-no-store.d.ts","./node_modules/next/cache.d.ts","./node_modules/next/dist/shared/lib/runtime-config.external.d.ts","./node_modules/next/config.d.ts","./node_modules/next/dist/pages/_document.d.ts","./node_modules/next/document.d.ts","./node_modules/next/dist/shared/lib/dynamic.d.ts","./node_modules/next/dynamic.d.ts","./node_modules/next/dist/pages/_error.d.ts","./node_modules/next/error.d.ts","./node_modules/next/dist/shared/lib/head.d.ts","./node_modules/next/head.d.ts","./node_modules/next/dist/shared/lib/get-img-props.d.ts","./node_modules/next/dist/client/image-component.d.ts","./node_modules/next/dist/shared/lib/image-external.d.ts","./node_modules/next/image.d.ts","./node_modules/next/dist/client/link.d.ts","./node_modules/next/link.d.ts","./node_modules/next/dist/client/components/redirect-status-code.d.ts","./node_modules/next/dist/client/components/redirect.d.ts","./node_modules/next/dist/client/components/not-found.d.ts","./node_modules/next/dist/client/components/navigation.react-server.d.ts","./node_modules/next/dist/client/components/navigation.d.ts","./node_modules/next/navigation.d.ts","./node_modules/next/router.d.ts","./node_modules/next/dist/client/script.d.ts","./node_modules/next/script.d.ts","./node_modules/next/types/global.d.ts","./node_modules/next/types/compiled.d.ts","./node_modules/next/index.d.ts","./src/components/logoutbutton.tsx","./src/components/navbar.tsx","./src/app/layout.tsx","./src/app/page.tsx","./src/components/analyzeform.tsx","./src/components/plancard.tsx","./src/components/scorebadge.tsx","./src/app/dashboard/page.tsx","./src/components/coverlettersection.tsx","./src/app/dashboard/analysis/[id]/page.tsx","./src/components/authform.tsx","./src/app/login/page.tsx","./src/app/register/page.tsx","./node_modules/@types/json5/index.d.ts"],"fileIdsList":[[113,159,471],[113,159,470],[113,159],[113,159,472],[113,156,159],[113,158,159],[159],[113,159,164,192],[113,159,160,165,170,178,189,200],[113,159,160,161,170,178],[108,109,110,113,159],[113,159,162,201],[113,159,163,164,171,179],[113,159,164,189,197],[113,159,165,167,170,178],[113,158,159,166],[113,159,167,168],[113,159,169,170],[113,158,159,170],[113,159,170,171,172,189,200],[113,159,170,171,172,185,189,192],[113,159,167,170,173,178,189,200],[113,159,170,171,173,174,178,189,197,200],[113,159,173,175,189,197,200],[111,112,113,114,115,116,117,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206],[113,159,170,176],[113,159,177,200,205],[113,159,167,170,178,189],[113,159,179],[113,159,180],[113,158,159,181],[113,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206],[113,159,183],[113,159,184],[113,159,170,185,186],[113,159,185,187,201,203],[113,159,170,189,190,192],[113,159,191,192],[113,159,189,190],[113,159,192],[113,159,193],[113,156,159,189,194],[113,159,170,195,196],[113,159,195,196],[113,159,164,178,189,197],[113,159,198],[113,159,178,199],[113,159,173,184,200],[113,159,164,201],[113,159,189,202],[113,159,177,203],[113,159,204],[113,154,159],[113,154,159,170,172,181,189,192,200,203,205],[113,159,189,206],[113,159,261,265,266,267],[113,159,261,265,266],[113,159,261],[113,159,261,264,421,433,533],[113,159,261,263,421,433,533],[113,159,258,259,260],[113,159,224,225,228],[113,159,509],[113,159,512],[113,159,225,226,228,229,230],[113,159,225],[113,159,225,226,228],[113,159,225,226],[113,159,233],[113,159,220,233,234],[113,159,220,233],[113,159,220,227],[113,159,221],[113,159,220,221,222,224],[113,159,220],[113,159,516,517],[113,159,516,517,518,519],[113,159,516,518],[113,159,516],[113,159,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466],[113,159,435],[113,159,435,445],[113,159,534],[113,159,536],[113,159,538,539,540],[113,159,542],[113,159,255,273,275,421,425],[113,159,255,269,277,283,292],[113,159,425],[113,159,269,399,425],[113,159,327,345,360,568],[113,159,369],[113,159,255,274,313,323,396,397,425,568],[113,159,274,568],[113,159,323,324,325,425,568],[113,159,274,313,425,568],[113,159,568],[113,159,255,274,275,568],[113,159,353],[113,158,159,207,352],[113,159,261,346,347,348,366,367],[113,159,261,346],[113,159,336],[113,159,335,337,475],[113,159,261,346,347,364],[113,159,342,367,561],[113,159,559,560],[113,159,288,558],[113,159,339],[113,158,159,207,288,302,335,336,337,338],[113,159,261,364,366,367],[113,159,364,366],[113,159,364,365,367],[113,159,184,207],[113,159,334],[113,158,159,207,268,277,330,331,332,333],[113,159,256,261,552],[113,159,200,207,261],[113,159,261,274,311],[113,159,261,274],[113,159,309,314],[113,159,261,310,424],[113,159,173,207,261,263,264,421,431,432,533],[113,159,421],[113,159,254],[113,159,414,415,416,417,418,419],[113,159,416],[113,159,261,310,346,424],[113,159,261,346,422,424],[113,159,261,346,424],[113,159,173,207,268,424],[113,159,173,207,277,278,284,300,302,334,339,340,362,364],[113,159,331,334,339,347,349,350,351,353,354,355,356,357,358,359,568],[113,159,332],[113,159,184,207,261,277,300,302,303,305,330,362,363,367,421,425,568],[113,159,173,207,268,269,288,335,426],[113,159,173,207,269,425],[113,159,173,189,207,268,269,284],[113,159,173,184,200,207,268,269,274,277,278,284,285,293,294,296,299,300,302,303,304,305,329,330,363,364,372,374,377,379,382,384,385,386,387,425],[113,159,173,189,207],[113,159,255,256,257,277,284,421,424,568],[113,159,173,189,200,207,281,398,400,401,568],[113,159,184,200,207,268,281,284,290,294,296,297,298,303,330,377,388,390,396,410,411],[113,159,271,330,425],[113,159,284,425],[113,159,285,378],[113,159,380,381],[113,159,380],[113,159,378],[113,159,380,383],[113,159,280,281],[113,159,280,306],[113,159,280],[113,159,282,285,376],[113,159,375],[113,159,281,282],[113,159,282,373],[113,159,281],[113,159,362],[113,159,173,207,278,284,301,321,327,341,344,361,364],[113,159,315,316,317,318,319,320,342,343,367,422],[113,159,371],[113,159,173,207,278,284,301,307,368,370,372,421,424],[113,159,173,200,207,256,284,329,425],[113,159,326],[113,159,173,207,404,409],[113,159,293,302,329,424],[113,159,392,396,410,413],[113,159,173,271,396,404,405,413],[113,159,255,293,304,407,425],[113,159,173,207,274,304,391,392,402,403,406,408,425],[113,159,262,300,301,302,421,424],[113,159,173,184,200,207,268,271,276,277,278,282,284,290,293,294,296,297,298,299,303,305,329,330,374,388,389,424],[113,159,173,207,271,284,390,412,425],[113,159,173,207,268,277],[113,159,173,184,207,254,256,261,269,277,278,284,299,300,302,303,305,371,421,424],[113,159,173,184,200,207,268,279,282,283],[113,159,280,328],[113,159,173,207,277,278,280],[113,159,173,207,285,425],[113,159,173,207],[113,159,288],[113,159,287],[113,159,426],[113,159,286,288,290,425],[113,159,286,288,425],[113,159,173,207,268,274,279,289,425,426,427],[113,159,261,364,365,366],[113,159,322],[113,159,256,261],[113,159,261,296],[113,159,261,262,299,302,305,421,424],[113,159,256,552,553],[113,159,261,314],[113,159,184,200,207,254,261,308,310,312,313,424],[113,159,268,274,296],[113,159,295],[113,159,171,173,184,207,254,261,314,323,421,422,423],[113,159,261,263,264,421,433,529,530,531,532],[113,159,164],[113,159,393,394,395],[113,159,393],[113,159,544],[113,159,546],[113,159,548],[113,159,550],[113,159,476],[113,159,554],[113,159,421,434,477,533,535,537,541,543,545,547,549,551,555,557,563,564,566,567,568],[113,159,556],[113,159,562],[113,159,310],[113,159,565],[113,158,159,289,290,426,427,428,429,430,433],[113,159,207],[113,159,173,175,184,207,254,261,263,264,265,267,269,413,420,424,433,533],[98,113,159],[96,98,113,159],[87,95,96,97,99,101,113,159],[85,113,159],[88,93,98,101,113,159],[84,101,113,159],[88,89,92,93,94,101,113,159],[88,89,90,92,93,101,113,159],[85,86,87,88,89,93,94,95,97,98,99,101,113,159],[101,113,159],[83,85,86,87,88,89,90,92,93,94,95,96,97,98,99,100,113,159],[83,101,113,159],[88,90,91,93,94,101,113,159],[92,101,113,159],[93,94,98,101,113,159],[86,96,113,159],[113,159,209,218],[113,159,208,209],[103,104,113,159],[102,105,113,159],[113,159,223],[113,126,130,159,200],[113,126,159,189,200],[113,121,159],[113,123,126,159,197,200],[113,159,178,197],[113,121,159,207],[113,123,126,159,178,200],[113,118,119,122,125,159,170,189,200],[113,126,133,159],[113,118,124,159],[113,126,147,148,159],[113,122,126,159,192,200,207],[113,147,159,207],[113,120,121,159,207],[113,126,159],[113,120,121,122,123,124,125,126,127,128,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,148,149,150,151,152,153,159],[113,126,141,159],[113,126,133,134,159],[113,124,126,134,135,159],[113,125,159],[113,118,121,126,159],[113,126,130,134,135,159],[113,130,159],[113,124,126,129,159,200],[113,118,123,126,133,159],[113,159,189],[113,121,126,147,159,205,207],[113,159,238,239],[113,159,238],[113,159,219,238,239,249],[102,113,159,170,171,173,174,175,178,189,197,200,206,207,209,210,211,212,213,214,215,216,217,218],[113,159,211,212,213,214],[113,159,211,212,213],[113,159,211],[113,159,212],[113,159,209],[113,159,250],[113,159,231,244,245,521],[113,159,220,231,235,236,521],[113,159,513],[113,159,171,189,219,220,225,231,232,235,237,240,241,242,243,246,247,249,508,521],[113,159,231,244,245,246,521],[113,159,219,248],[113,159,205,506],[113,159,231,232,235,237,240,521],[113,159,171,189,219,220,225,231,232,235,236,237,240,241,242,243,244,245,246,247,248,249,508,521],[113,159,171,189,205,219,220,225,228,231,232,235,236,237,240,241,242,243,244,245,246,247,248,249,506,507,508,510,511,513,514,515,520,521],[113,159,493],[113,159,484,485],[113,159,481,482,484,486,487,492],[113,159,482,484],[113,159,492],[113,159,484],[113,159,481,482,484,487,488,489,490,491],[113,159,481,482,483],[113,159,434,474,479,480,495,498],[113,159,434,474,479,495,500],[113,159,434,479],[113,159,434,474,479,495,498],[113,159,434,474,478,479,495],[113,159,474,479,524,557,563,576,578],[113,159,474,479,480,498,557,563,574,575,576],[113,159,569,571],[113,159,580],[113,159,478,557],[113,159,261,563],[113,159,261,557,563],[113,159,563],[113,159,479,557,570],[113,159,261,478,563],[113,159,498,521],[113,159,495,496,497],[113,159,468,474,477,478],[113,159,473],[113,159,496,521],[113,159,495],[113,159,521,524],[113,159,478,480,521],[113,159,468,521],[113,159,467],[113,159,474,478,479],[113,159,495,521],[113,159,494],[113,159,434,468],[106,113,159],[113,159,180,251]],"fileInfos":[{"version":"c430d44666289dae81f30fa7b2edebf186ecc91a2d4c71266ea6ae76388792e1","affectsGlobalScope":true,"impliedFormat":1},{"version":"45b7ab580deca34ae9729e97c13cfd999df04416a79116c3bfb483804f85ded4","impliedFormat":1},{"version":"3facaf05f0c5fc569c5649dd359892c98a85557e3e0c847964caeb67076f4d75","impliedFormat":1},{"version":"e44bb8bbac7f10ecc786703fe0a6a4b952189f908707980ba8f3c8975a760962","impliedFormat":1},{"version":"5e1c4c362065a6b95ff952c0eab010f04dcd2c3494e813b493ecfd4fcb9fc0d8","impliedFormat":1},{"version":"68d73b4a11549f9c0b7d352d10e91e5dca8faa3322bfb77b661839c42b1ddec7","impliedFormat":1},{"version":"5efce4fc3c29ea84e8928f97adec086e3dc876365e0982cc8479a07954a3efd4","impliedFormat":1},{"version":"feecb1be483ed332fad555aff858affd90a48ab19ba7272ee084704eb7167569","impliedFormat":1},{"version":"ee7bad0c15b58988daa84371e0b89d313b762ab83cb5b31b8a2d1162e8eb41c2","impliedFormat":1},{"version":"27bdc30a0e32783366a5abeda841bc22757c1797de8681bbe81fbc735eeb1c10","impliedFormat":1},{"version":"8fd575e12870e9944c7e1d62e1f5a73fcf23dd8d3a321f2a2c74c20d022283fe","impliedFormat":1},{"version":"2ab096661c711e4a81cc464fa1e6feb929a54f5340b46b0a07ac6bbf857471f0","impliedFormat":1},{"version":"080941d9f9ff9307f7e27a83bcd888b7c8270716c39af943532438932ec1d0b9","affectsGlobalScope":true,"impliedFormat":1},{"version":"2e80ee7a49e8ac312cc11b77f1475804bee36b3b2bc896bead8b6e1266befb43","affectsGlobalScope":true,"impliedFormat":1},{"version":"c57796738e7f83dbc4b8e65132f11a377649c00dd3eee333f672b8f0a6bea671","affectsGlobalScope":true,"impliedFormat":1},{"version":"dc2df20b1bcdc8c2d34af4926e2c3ab15ffe1160a63e58b7e09833f616efff44","affectsGlobalScope":true,"impliedFormat":1},{"version":"515d0b7b9bea2e31ea4ec968e9edd2c39d3eebf4a2d5cbd04e88639819ae3b71","affectsGlobalScope":true,"impliedFormat":1},{"version":"0559b1f683ac7505ae451f9a96ce4c3c92bdc71411651ca6ddb0e88baaaad6a3","affectsGlobalScope":true,"impliedFormat":1},{"version":"0dc1e7ceda9b8b9b455c3a2d67b0412feab00bd2f66656cd8850e8831b08b537","affectsGlobalScope":true,"impliedFormat":1},{"version":"ce691fb9e5c64efb9547083e4a34091bcbe5bdb41027e310ebba8f7d96a98671","affectsGlobalScope":true,"impliedFormat":1},{"version":"8d697a2a929a5fcb38b7a65594020fcef05ec1630804a33748829c5ff53640d0","affectsGlobalScope":true,"impliedFormat":1},{"version":"4ff2a353abf8a80ee399af572debb8faab2d33ad38c4b4474cff7f26e7653b8d","affectsGlobalScope":true,"impliedFormat":1},{"version":"fb0f136d372979348d59b3f5020b4cdb81b5504192b1cacff5d1fbba29378aa1","affectsGlobalScope":true,"impliedFormat":1},{"version":"d15bea3d62cbbdb9797079416b8ac375ae99162a7fba5de2c6c505446486ac0a","affectsGlobalScope":true,"impliedFormat":1},{"version":"68d18b664c9d32a7336a70235958b8997ebc1c3b8505f4f1ae2b7e7753b87618","affectsGlobalScope":true,"impliedFormat":1},{"version":"eb3d66c8327153d8fa7dd03f9c58d351107fe824c79e9b56b462935176cdf12a","affectsGlobalScope":true,"impliedFormat":1},{"version":"38f0219c9e23c915ef9790ab1d680440d95419ad264816fa15009a8851e79119","affectsGlobalScope":true,"impliedFormat":1},{"version":"69ab18c3b76cd9b1be3d188eaf8bba06112ebbe2f47f6c322b5105a6fbc45a2e","affectsGlobalScope":true,"impliedFormat":1},{"version":"a680117f487a4d2f30ea46f1b4b7f58bef1480456e18ba53ee85c2746eeca012","affectsGlobalScope":true,"impliedFormat":1},{"version":"2f11ff796926e0832f9ae148008138ad583bd181899ab7dd768a2666700b1893","affectsGlobalScope":true,"impliedFormat":1},{"version":"4de680d5bb41c17f7f68e0419412ca23c98d5749dcaaea1896172f06435891fc","affectsGlobalScope":true,"impliedFormat":1},{"version":"954296b30da6d508a104a3a0b5d96b76495c709785c1d11610908e63481ee667","affectsGlobalScope":true,"impliedFormat":1},{"version":"ac9538681b19688c8eae65811b329d3744af679e0bdfa5d842d0e32524c73e1c","affectsGlobalScope":true,"impliedFormat":1},{"version":"0a969edff4bd52585473d24995c5ef223f6652d6ef46193309b3921d65dd4376","affectsGlobalScope":true,"impliedFormat":1},{"version":"9e9fbd7030c440b33d021da145d3232984c8bb7916f277e8ffd3dc2e3eae2bdb","affectsGlobalScope":true,"impliedFormat":1},{"version":"811ec78f7fefcabbda4bfa93b3eb67d9ae166ef95f9bff989d964061cbf81a0c","affectsGlobalScope":true,"impliedFormat":1},{"version":"717937616a17072082152a2ef351cb51f98802fb4b2fdabd32399843875974ca","affectsGlobalScope":true,"impliedFormat":1},{"version":"d7e7d9b7b50e5f22c915b525acc5a49a7a6584cf8f62d0569e557c5cfc4b2ac2","affectsGlobalScope":true,"impliedFormat":1},{"version":"71c37f4c9543f31dfced6c7840e068c5a5aacb7b89111a4364b1d5276b852557","affectsGlobalScope":true,"impliedFormat":1},{"version":"576711e016cf4f1804676043e6a0a5414252560eb57de9faceee34d79798c850","affectsGlobalScope":true,"impliedFormat":1},{"version":"89c1b1281ba7b8a96efc676b11b264de7a8374c5ea1e6617f11880a13fc56dc6","affectsGlobalScope":true,"impliedFormat":1},{"version":"74f7fa2d027d5b33eb0471c8e82a6c87216223181ec31247c357a3e8e2fddc5b","affectsGlobalScope":true,"impliedFormat":1},{"version":"d6d7ae4d1f1f3772e2a3cde568ed08991a8ae34a080ff1151af28b7f798e22ca","affectsGlobalScope":true,"impliedFormat":1},{"version":"063600664504610fe3e99b717a1223f8b1900087fab0b4cad1496a114744f8df","affectsGlobalScope":true,"impliedFormat":1},{"version":"934019d7e3c81950f9a8426d093458b65d5aff2c7c1511233c0fd5b941e608ab","affectsGlobalScope":true,"impliedFormat":1},{"version":"52ada8e0b6e0482b728070b7639ee42e83a9b1c22d205992756fe020fd9f4a47","affectsGlobalScope":true,"impliedFormat":1},{"version":"3bdefe1bfd4d6dee0e26f928f93ccc128f1b64d5d501ff4a8cf3c6371200e5e6","affectsGlobalScope":true,"impliedFormat":1},{"version":"59fb2c069260b4ba00b5643b907ef5d5341b167e7d1dbf58dfd895658bda2867","affectsGlobalScope":true,"impliedFormat":1},{"version":"639e512c0dfc3fad96a84caad71b8834d66329a1f28dc95e3946c9b58176c73a","affectsGlobalScope":true,"impliedFormat":1},{"version":"368af93f74c9c932edd84c58883e736c9e3d53cec1fe24c0b0ff451f529ceab1","affectsGlobalScope":true,"impliedFormat":1},{"version":"af3dd424cf267428f30ccfc376f47a2c0114546b55c44d8c0f1d57d841e28d74","affectsGlobalScope":true,"impliedFormat":1},{"version":"995c005ab91a498455ea8dfb63aa9f83fa2ea793c3d8aa344be4a1678d06d399","affectsGlobalScope":true,"impliedFormat":1},{"version":"959d36cddf5e7d572a65045b876f2956c973a586da58e5d26cde519184fd9b8a","affectsGlobalScope":true,"impliedFormat":1},{"version":"965f36eae237dd74e6cca203a43e9ca801ce38824ead814728a2807b1910117d","affectsGlobalScope":true,"impliedFormat":1},{"version":"3925a6c820dcb1a06506c90b1577db1fdbf7705d65b62b99dce4be75c637e26b","affectsGlobalScope":true,"impliedFormat":1},{"version":"0a3d63ef2b853447ec4f749d3f368ce642264246e02911fcb1590d8c161b8005","affectsGlobalScope":true,"impliedFormat":1},{"version":"8cdf8847677ac7d20486e54dd3fcf09eda95812ac8ace44b4418da1bbbab6eb8","affectsGlobalScope":true,"impliedFormat":1},{"version":"8444af78980e3b20b49324f4a16ba35024fef3ee069a0eb67616ea6ca821c47a","affectsGlobalScope":true,"impliedFormat":1},{"version":"3287d9d085fbd618c3971944b65b4be57859f5415f495b33a6adc994edd2f004","affectsGlobalScope":true,"impliedFormat":1},{"version":"b4b67b1a91182421f5df999988c690f14d813b9850b40acd06ed44691f6727ad","affectsGlobalScope":true,"impliedFormat":1},{"version":"df83c2a6c73228b625b0beb6669c7ee2a09c914637e2d35170723ad49c0f5cd4","affectsGlobalScope":true,"impliedFormat":1},{"version":"436aaf437562f276ec2ddbee2f2cdedac7664c1e4c1d2c36839ddd582eeb3d0a","affectsGlobalScope":true,"impliedFormat":1},{"version":"8e3c06ea092138bf9fa5e874a1fdbc9d54805d074bee1de31b99a11e2fec239d","affectsGlobalScope":true,"impliedFormat":1},{"version":"87dc0f382502f5bbce5129bdc0aea21e19a3abbc19259e0b43ae038a9fc4e326","affectsGlobalScope":true,"impliedFormat":1},{"version":"b1cb28af0c891c8c96b2d6b7be76bd394fddcfdb4709a20ba05a7c1605eea0f9","affectsGlobalScope":true,"impliedFormat":1},{"version":"2fef54945a13095fdb9b84f705f2b5994597640c46afeb2ce78352fab4cb3279","affectsGlobalScope":true,"impliedFormat":1},{"version":"ac77cb3e8c6d3565793eb90a8373ee8033146315a3dbead3bde8db5eaf5e5ec6","affectsGlobalScope":true,"impliedFormat":1},{"version":"56e4ed5aab5f5920980066a9409bfaf53e6d21d3f8d020c17e4de584d29600ad","affectsGlobalScope":true,"impliedFormat":1},{"version":"4ece9f17b3866cc077099c73f4983bddbcb1dc7ddb943227f1ec070f529dedd1","affectsGlobalScope":true,"impliedFormat":1},{"version":"0a6282c8827e4b9a95f4bf4f5c205673ada31b982f50572d27103df8ceb8013c","affectsGlobalScope":true,"impliedFormat":1},{"version":"1c9319a09485199c1f7b0498f2988d6d2249793ef67edda49d1e584746be9032","affectsGlobalScope":true,"impliedFormat":1},{"version":"e3a2a0cee0f03ffdde24d89660eba2685bfbdeae955a6c67e8c4c9fd28928eeb","affectsGlobalScope":true,"impliedFormat":1},{"version":"811c71eee4aa0ac5f7adf713323a5c41b0cf6c4e17367a34fbce379e12bbf0a4","affectsGlobalScope":true,"impliedFormat":1},{"version":"51ad4c928303041605b4d7ae32e0c1ee387d43a24cd6f1ebf4a2699e1076d4fa","affectsGlobalScope":true,"impliedFormat":1},{"version":"60037901da1a425516449b9a20073aa03386cce92f7a1fd902d7602be3a7c2e9","affectsGlobalScope":true,"impliedFormat":1},{"version":"d4b1d2c51d058fc21ec2629fff7a76249dec2e36e12960ea056e3ef89174080f","affectsGlobalScope":true,"impliedFormat":1},{"version":"22adec94ef7047a6c9d1af3cb96be87a335908bf9ef386ae9fd50eeb37f44c47","affectsGlobalScope":true,"impliedFormat":1},{"version":"196cb558a13d4533a5163286f30b0509ce0210e4b316c56c38d4c0fd2fb38405","affectsGlobalScope":true,"impliedFormat":1},{"version":"73f78680d4c08509933daf80947902f6ff41b6230f94dd002ae372620adb0f60","affectsGlobalScope":true,"impliedFormat":1},{"version":"c5239f5c01bcfa9cd32f37c496cf19c61d69d37e48be9de612b541aac915805b","affectsGlobalScope":true,"impliedFormat":1},{"version":"8e7f8264d0fb4c5339605a15daadb037bf238c10b654bb3eee14208f860a32ea","affectsGlobalScope":true,"impliedFormat":1},{"version":"782dec38049b92d4e85c1585fbea5474a219c6984a35b004963b00beb1aab538","affectsGlobalScope":true,"impliedFormat":1},{"version":"402e5c534fb2b85fa771170595db3ac0dd532112c8fa44fc23f233bc6967488b","impliedFormat":1},{"version":"52dcc257df5119fb66d864625112ce5033ac51a4c2afe376a0b299d2f7f76e4a","impliedFormat":1},{"version":"e5bab5f871ef708d52d47b3e5d0aa72a08ee7a152f33931d9a60809711a2a9a3","impliedFormat":1},{"version":"e16dc2a81595736024a206c7d5c8a39bfe2e6039208ef29981d0d95434ba8fcf","impliedFormat":1},{"version":"38cb107048cd8ba54a70014ef9a30cf57bee0d9f10a0ca4cefa974056e1ee460","impliedFormat":1},{"version":"19ee8416e6473ed6c7adb868fa796b5653cf0fa2a337658e677eaa0d134388c3","impliedFormat":1},{"version":"1328ab4e442614b28cdb3d4b414cf68325c0da0dca07287a338d0654b7a00261","impliedFormat":1},{"version":"a039dc21f045919f3cbee2ec13812cc6cc3eebc99dae4be00973230f468d19a6","impliedFormat":1},{"version":"3fbe57af01460e49dcd29df55d6931e1672bc6f1be0fb073d11410bc16f9037d","impliedFormat":1},{"version":"f760be449e8562ec5c09bb5187e8e1eabf3c113c0c58cddda53ef8c69f3e2131","impliedFormat":1},{"version":"44325ed13294fce6ab825b82947bbeed2611db7dad9d9135260192f375e5a189","impliedFormat":1},{"version":"e392e8fb5b514eafc585601c1d781485aa6dd6a320e75daf1064a4c6918a1b45","impliedFormat":1},{"version":"46e4a36e8ddbdfb4e7330e11c81c970dc8b218611df9183d39c41c5f8c653b55","impliedFormat":1},{"version":"3cc8a3d123b6b232d48d34b51b785f9da8d193f5b5817fa521fcd2f3b9315c55","impliedFormat":1},{"version":"6332f565867cf4a740a70e30f31cefba37ef7cebcf74f22eab8d744fde6d193e","impliedFormat":1},{"version":"9a195d8476f48523446ece812e5450b5b1ec8c3b6abf99efb8ee2479524f6f56","impliedFormat":1},{"version":"17f2922d41ddd032830a91371c948cd9ce903b35c95adca72271a54584f19b0b","impliedFormat":1},{"version":"3eed76ede2a1a14d7c9bb0a642041282dcc264811139d3dd275c9fe14efc9840","impliedFormat":1},{"version":"354a7f8e1287d9d6b7561bc97fdd8cbc2f7c1dd79e4cb37b942e8a5cfaff1085","impliedFormat":1},{"version":"8d369483f0c2b9ee388129cfdb6a43bc8112b377e86a41884bd06e19ce04f4c1","impliedFormat":99},{"version":"b558c9a18ea4e6e4157124465c3ef1063e64640da139e67be5edb22f534f2f08","impliedFormat":1},{"version":"01374379f82be05d25c08d2f30779fa4a4c41895a18b93b33f14aeef51768692","impliedFormat":1},{"version":"b0dee183d4e65cf938242efaf3d833c6b645afb35039d058496965014f158141","impliedFormat":1},{"version":"c0bbbf84d3fbd85dd60d040c81e8964cc00e38124a52e9c5dcdedf45fea3f213","impliedFormat":1},"10384e02e906948500f9ed2ac5b0027aeb64ec99754b92a888e2f25f0322f49b",{"version":"70521b6ab0dcba37539e5303104f29b721bfb2940b2776da4cc818c07e1fefc1","affectsGlobalScope":true,"impliedFormat":1},{"version":"ab41ef1f2cdafb8df48be20cd969d875602483859dc194e9c97c8a576892c052","affectsGlobalScope":true,"impliedFormat":1},{"version":"d153a11543fd884b596587ccd97aebbeed950b26933ee000f94009f1ab142848","affectsGlobalScope":true,"impliedFormat":1},{"version":"21d819c173c0cf7cc3ce57c3276e77fd9a8a01d35a06ad87158781515c9a438a","impliedFormat":1},{"version":"98cffbf06d6bab333473c70a893770dbe990783904002c4f1a960447b4b53dca","affectsGlobalScope":true,"impliedFormat":1},{"version":"ba481bca06f37d3f2c137ce343c7d5937029b2468f8e26111f3c9d9963d6568d","affectsGlobalScope":true,"impliedFormat":1},{"version":"6d9ef24f9a22a88e3e9b3b3d8c40ab1ddb0853f1bfbd5c843c37800138437b61","affectsGlobalScope":true,"impliedFormat":1},{"version":"1db0b7dca579049ca4193d034d835f6bfe73096c73663e5ef9a0b5779939f3d0","affectsGlobalScope":true,"impliedFormat":1},{"version":"9798340ffb0d067d69b1ae5b32faa17ab31b82466a3fc00d8f2f2df0c8554aaa","affectsGlobalScope":true,"impliedFormat":1},{"version":"f26b11d8d8e4b8028f1c7d618b22274c892e4b0ef5b3678a8ccbad85419aef43","affectsGlobalScope":true,"impliedFormat":1},{"version":"5929864ce17fba74232584d90cb721a89b7ad277220627cc97054ba15a98ea8f","impliedFormat":1},{"version":"763fe0f42b3d79b440a9b6e51e9ba3f3f91352469c1e4b3b67bfa4ff6352f3f4","impliedFormat":1},{"version":"25c8056edf4314820382a5fdb4bb7816999acdcb929c8f75e3f39473b87e85bc","impliedFormat":1},{"version":"c464d66b20788266e5353b48dc4aa6bc0dc4a707276df1e7152ab0c9ae21fad8","impliedFormat":1},{"version":"78d0d27c130d35c60b5e5566c9f1e5be77caf39804636bc1a40133919a949f21","impliedFormat":1},{"version":"c6fd2c5a395f2432786c9cb8deb870b9b0e8ff7e22c029954fabdd692bff6195","impliedFormat":1},{"version":"1d6e127068ea8e104a912e42fc0a110e2aa5a66a356a917a163e8cf9a65e4a75","impliedFormat":1},{"version":"5ded6427296cdf3b9542de4471d2aa8d3983671d4cac0f4bf9c637208d1ced43","impliedFormat":1},{"version":"7f182617db458e98fc18dfb272d40aa2fff3a353c44a89b2c0ccb3937709bfb5","impliedFormat":1},{"version":"cadc8aced301244057c4e7e73fbcae534b0f5b12a37b150d80e5a45aa4bebcbd","impliedFormat":1},{"version":"385aab901643aa54e1c36f5ef3107913b10d1b5bb8cbcd933d4263b80a0d7f20","impliedFormat":1},{"version":"9670d44354bab9d9982eca21945686b5c24a3f893db73c0dae0fd74217a4c219","impliedFormat":1},{"version":"0b8a9268adaf4da35e7fa830c8981cfa22adbbe5b3f6f5ab91f6658899e657a7","impliedFormat":1},{"version":"11396ed8a44c02ab9798b7dca436009f866e8dae3c9c25e8c1fbc396880bf1bb","impliedFormat":1},{"version":"ba7bc87d01492633cb5a0e5da8a4a42a1c86270e7b3d2dea5d156828a84e4882","impliedFormat":1},{"version":"4893a895ea92c85345017a04ed427cbd6a1710453338df26881a6019432febdd","impliedFormat":1},{"version":"c21dc52e277bcfc75fac0436ccb75c204f9e1b3fa5e12729670910639f27343e","impliedFormat":1},{"version":"13f6f39e12b1518c6650bbb220c8985999020fe0f21d818e28f512b7771d00f9","impliedFormat":1},{"version":"9b5369969f6e7175740bf51223112ff209f94ba43ecd3bb09eefff9fd675624a","impliedFormat":1},{"version":"4fe9e626e7164748e8769bbf74b538e09607f07ed17c2f20af8d680ee49fc1da","impliedFormat":1},{"version":"24515859bc0b836719105bb6cc3d68255042a9f02a6022b3187948b204946bd2","impliedFormat":1},{"version":"ea0148f897b45a76544ae179784c95af1bd6721b8610af9ffa467a518a086a43","impliedFormat":1},{"version":"24c6a117721e606c9984335f71711877293a9651e44f59f3d21c1ea0856f9cc9","impliedFormat":1},{"version":"dd3273ead9fbde62a72949c97dbec2247ea08e0c6952e701a483d74ef92d6a17","impliedFormat":1},{"version":"405822be75ad3e4d162e07439bac80c6bcc6dbae1929e179cf467ec0b9ee4e2e","impliedFormat":1},{"version":"0db18c6e78ea846316c012478888f33c11ffadab9efd1cc8bcc12daded7a60b6","impliedFormat":1},{"version":"e61be3f894b41b7baa1fbd6a66893f2579bfad01d208b4ff61daef21493ef0a8","impliedFormat":1},{"version":"bd0532fd6556073727d28da0edfd1736417a3f9f394877b6d5ef6ad88fba1d1a","impliedFormat":1},{"version":"89167d696a849fce5ca508032aabfe901c0868f833a8625d5a9c6e861ef935d2","impliedFormat":1},{"version":"615ba88d0128ed16bf83ef8ccbb6aff05c3ee2db1cc0f89ab50a4939bfc1943f","impliedFormat":1},{"version":"a4d551dbf8746780194d550c88f26cf937caf8d56f102969a110cfaed4b06656","impliedFormat":1},{"version":"8bd86b8e8f6a6aa6c49b71e14c4ffe1211a0e97c80f08d2c8cc98838006e4b88","impliedFormat":1},{"version":"317e63deeb21ac07f3992f5b50cdca8338f10acd4fbb7257ebf56735bf52ab00","impliedFormat":1},{"version":"4732aec92b20fb28c5fe9ad99521fb59974289ed1e45aecb282616202184064f","impliedFormat":1},{"version":"2e85db9e6fd73cfa3d7f28e0ab6b55417ea18931423bd47b409a96e4a169e8e6","impliedFormat":1},{"version":"c46e079fe54c76f95c67fb89081b3e399da2c7d109e7dca8e4b58d83e332e605","impliedFormat":1},{"version":"bf67d53d168abc1298888693338cb82854bdb2e69ef83f8a0092093c2d562107","impliedFormat":1},{"version":"b52476feb4a0cbcb25e5931b930fc73cb6643fb1a5060bf8a3dda0eeae5b4b68","affectsGlobalScope":true,"impliedFormat":1},{"version":"e2677634fe27e87348825bb041651e22d50a613e2fdf6a4a3ade971d71bac37e","impliedFormat":1},{"version":"7394959e5a741b185456e1ef5d64599c36c60a323207450991e7a42e08911419","impliedFormat":1},{"version":"8c0bcd6c6b67b4b503c11e91a1fb91522ed585900eab2ab1f61bba7d7caa9d6f","impliedFormat":1},{"version":"8cd19276b6590b3ebbeeb030ac271871b9ed0afc3074ac88a94ed2449174b776","affectsGlobalScope":true,"impliedFormat":1},{"version":"696eb8d28f5949b87d894b26dc97318ef944c794a9a4e4f62360cd1d1958014b","impliedFormat":1},{"version":"3f8fa3061bd7402970b399300880d55257953ee6d3cd408722cb9ac20126460c","impliedFormat":1},{"version":"35ec8b6760fd7138bbf5809b84551e31028fb2ba7b6dc91d95d098bf212ca8b4","affectsGlobalScope":true,"impliedFormat":1},{"version":"5524481e56c48ff486f42926778c0a3cce1cc85dc46683b92b1271865bcf015a","impliedFormat":1},{"version":"68bd56c92c2bd7d2339457eb84d63e7de3bd56a69b25f3576e1568d21a162398","affectsGlobalScope":true,"impliedFormat":1},{"version":"3e93b123f7c2944969d291b35fed2af79a6e9e27fdd5faa99748a51c07c02d28","impliedFormat":1},{"version":"9d19808c8c291a9010a6c788e8532a2da70f811adb431c97520803e0ec649991","impliedFormat":1},{"version":"87aad3dd9752067dc875cfaa466fc44246451c0c560b820796bdd528e29bef40","impliedFormat":1},{"version":"4aacb0dd020eeaef65426153686cc639a78ec2885dc72ad220be1d25f1a439df","impliedFormat":1},{"version":"f0bd7e6d931657b59605c44112eaf8b980ba7f957a5051ed21cb93d978cf2f45","impliedFormat":1},{"version":"8db0ae9cb14d9955b14c214f34dae1b9ef2baee2fe4ce794a4cd3ac2531e3255","affectsGlobalScope":true,"impliedFormat":1},{"version":"15fc6f7512c86810273af28f224251a5a879e4261b4d4c7e532abfbfc3983134","impliedFormat":1},{"version":"58adba1a8ab2d10b54dc1dced4e41f4e7c9772cbbac40939c0dc8ce2cdb1d442","impliedFormat":1},{"version":"641942a78f9063caa5d6b777c99304b7d1dc7328076038c6d94d8a0b81fc95c1","impliedFormat":1},{"version":"1123a83f35cf56c97de746f0a7250012153c61a167e4a61668bf50e558162d14","impliedFormat":1},{"version":"855cd5f7eb396f5f1ab1bc0f8580339bff77b68a770f84c6b254e319bbfd1ac7","impliedFormat":1},{"version":"5650cf3dace09e7c25d384e3e6b818b938f68f4e8de96f52d9c5a1b3db068e86","impliedFormat":1},{"version":"1354ca5c38bd3fd3836a68e0f7c9f91f172582ba30ab15bb8c075891b91502b7","affectsGlobalScope":true,"impliedFormat":1},{"version":"7e20d899c28ca26a2a7afc98beaa69e63ff7fba0a8bc47b4e3bf3ede5e09e424","impliedFormat":1},{"version":"2d2fcaab481b31a5882065c7951255703ddbe1c0e507af56ea42d79ac3911201","impliedFormat":1},{"version":"a192fe8ec33f75edbc8d8f3ed79f768dfae11ff5735e7fe52bfa69956e46d78d","impliedFormat":1},{"version":"ca867399f7db82df981d6915bcbb2d81131d7d1ef683bc782b59f71dda59bc85","affectsGlobalScope":true,"impliedFormat":1},{"version":"372413016d17d804e1d139418aca0c68e47a83fb6669490857f4b318de8cccb3","affectsGlobalScope":true,"impliedFormat":1},{"version":"9e043a1bc8fbf2a255bccf9bf27e0f1caf916c3b0518ea34aa72357c0afd42ec","impliedFormat":1},{"version":"b4f70ec656a11d570e1a9edce07d118cd58d9760239e2ece99306ee9dfe61d02","impliedFormat":1},{"version":"3bc2f1e2c95c04048212c569ed38e338873f6a8593930cf5a7ef24ffb38fc3b6","impliedFormat":1},{"version":"6e70e9570e98aae2b825b533aa6292b6abd542e8d9f6e9475e88e1d7ba17c866","impliedFormat":1},{"version":"f9d9d753d430ed050dc1bf2667a1bab711ccbb1c1507183d794cc195a5b085cc","impliedFormat":1},{"version":"9eece5e586312581ccd106d4853e861aaaa1a39f8e3ea672b8c3847eedd12f6e","impliedFormat":1},{"version":"085f552d005479e2e6a7311cdbbe5d8c55c497b4d19274285df161ee9684cd9c","impliedFormat":1},{"version":"37ba7b45141a45ce6e80e66f2a96c8a5ab1bcef0fc2d0f56bb58df96ec67e972","impliedFormat":1},{"version":"45650f47bfb376c8a8ed39d4bcda5902ab899a3150029684ee4c10676d9fbaee","impliedFormat":1},{"version":"007faacc9268357caa21d24169f3f3f2497af3e9241308df2d89f6e6d9bb3f2e","affectsGlobalScope":true,"impliedFormat":1},{"version":"74cf591a0f63db318651e0e04cb55f8791385f86e987a67fd4d2eaab8191f730","impliedFormat":1},{"version":"5eab9b3dc9b34f185417342436ec3f106898da5f4801992d8ff38ab3aff346b5","impliedFormat":1},{"version":"12ed4559eba17cd977aa0db658d25c4047067444b51acfdcbf38470630642b23","affectsGlobalScope":true,"impliedFormat":1},{"version":"f3ffabc95802521e1e4bcba4c88d8615176dc6e09111d920c7a213bdda6e1d65","impliedFormat":1},{"version":"809821b8a065e3234a55b3a9d7846231ed18d66dd749f2494c66288d890daf7f","impliedFormat":1},{"version":"ae56f65caf3be91108707bd8dfbccc2a57a91feb5daabf7165a06a945545ed26","impliedFormat":1},{"version":"a136d5de521da20f31631a0a96bf712370779d1c05b7015d7019a9b2a0446ca9","impliedFormat":1},{"version":"c3b41e74b9a84b88b1dca61ec39eee25c0dbc8e7d519ba11bb070918cfacf656","affectsGlobalScope":true,"impliedFormat":1},{"version":"4737a9dc24d0e68b734e6cfbcea0c15a2cfafeb493485e27905f7856988c6b29","affectsGlobalScope":true,"impliedFormat":1},{"version":"36d8d3e7506b631c9582c251a2c0b8a28855af3f76719b12b534c6edf952748d","impliedFormat":1},{"version":"1ca69210cc42729e7ca97d3a9ad48f2e9cb0042bada4075b588ae5387debd318","impliedFormat":1},{"version":"f5ebe66baaf7c552cfa59d75f2bfba679f329204847db3cec385acda245e574e","impliedFormat":1},{"version":"ed59add13139f84da271cafd32e2171876b0a0af2f798d0c663e8eeb867732cf","affectsGlobalScope":true,"impliedFormat":1},{"version":"b7c5e2ea4a9749097c347454805e933844ed207b6eefec6b7cfd418b5f5f7b28","impliedFormat":1},{"version":"b1810689b76fd473bd12cc9ee219f8e62f54a7d08019a235d07424afbf074d25","impliedFormat":1},{"version":"2e8efcf17c471819d4b5ea941ec7bf3743f53704aab9be9a60459c0b3b75cd66","impliedFormat":1},{"version":"490fcce230a2941a84736a46478e533f11028941c06932aa12a2548c6c96555d","affectsGlobalScope":true,"impliedFormat":1},{"version":"a660aa95476042d3fdcc1343cf6bb8fdf24772d31712b1db321c5a4dcc325434","impliedFormat":1},{"version":"282f98006ed7fa9bb2cd9bdbe2524595cfc4bcd58a0bb3232e4519f2138df811","impliedFormat":1},{"version":"6222e987b58abfe92597e1273ad7233626285bc2d78409d4a7b113d81a83496b","impliedFormat":1},{"version":"cbe726263ae9a7bf32352380f7e8ab66ee25b3457137e316929269c19e18a2be","impliedFormat":1},{"version":"8b96046bf5fb0a815cba6b0880d9f97b7f3a93cf187e8dcfe8e2792e97f38f87","impliedFormat":99},{"version":"bacf2c84cf448b2cd02c717ad46c3d7fd530e0c91282888c923ad64810a4d511","affectsGlobalScope":true,"impliedFormat":1},{"version":"82e687ebd99518bc63ea04b0c3810fb6e50aa6942decd0ca6f7a56d9b9a212a6","impliedFormat":99},{"version":"7f698624bbbb060ece7c0e51b7236520ebada74b747d7523c7df376453ed6fea","impliedFormat":1},{"version":"8f07f2b6514744ac96e51d7cb8518c0f4de319471237ea10cf688b8d0e9d0225","impliedFormat":1},{"version":"257b83faa134d971c738a6b9e4c47e59bb7b23274719d92197580dd662bfafc3","impliedFormat":99},{"version":"d2e64a6f25013b099e83bfadb2c388d7bef3e8f3fdb25528225bbc841e7e7e3a","impliedFormat":99},{"version":"369ba5259e66ca8c7d35e3234f7a2a0863a770fdb8266505747c65cf346a0804","impliedFormat":99},{"version":"64d984f55025daf604f670b7dfd090ea765f2098aee871174ef2ee3e94479098","impliedFormat":99},{"version":"f147b6710441cf3ec3234adf63b0593ce5e8c9b692959d21d3babc8454bcf743","impliedFormat":99},{"version":"e96d5373a66c2cfbbc7e6642cf274055aa2c7ff6bd37be7480c66faf9804db6d","impliedFormat":99},{"version":"02bcdd7a76c5c1c485cbf05626d24c86ac8f9a1d8dc31f8924108bbaa4cf3ba9","impliedFormat":99},{"version":"c874ab6feac6e0fdf9142727c9a876065777a5392f14b0bbcf869b1e69eb46b5","impliedFormat":99},{"version":"7c553fc9e34773ddbaabe0fa1367d4b109101d0868a008f11042bee24b5a925d","impliedFormat":99},{"version":"9962ce696fbdce2421d883ca4b062a54f982496625437ae4d3633376c5ad4a80","impliedFormat":99},{"version":"e3ea467c4a7f743f3548c9ed61300591965b1d12c08c8bb9aaff8a002ba95fce","impliedFormat":99},{"version":"4c17183a07a63bea2653fbfc0a942b027160ddbee823024789a415f9589de327","impliedFormat":99},{"version":"3e2203c892297ea44b87470fde51b3d48cfe3eeb6901995de429539462894464","impliedFormat":99},{"version":"c84bf7a4abc5e7fdf45971a71b25b0e0d34ccd5e720a866dd78bb71d60d41a3f","impliedFormat":99},{"version":"e01ea380015ed698c3c0e2ccd0db72f3fc3ef1abc4519f122aa1c1a8d419a505","impliedFormat":99},{"version":"5ada1f8a9580c0f7478fe03ae3e07e958f0b79bdfb9dd50eeb98c1324f40011b","impliedFormat":99},{"version":"a8301dc90b4bd9fba333226ee0f1681aeeff1bd90233a8f647e687cb4b7d3521","impliedFormat":99},{"version":"e3225dc0bec183183509d290f641786245e6652bc3dce755f7ef404060693c35","impliedFormat":99},{"version":"09a03870ed8c55d7453bc9ad684df88965f2f770f987481ca71b8a09be5205bc","impliedFormat":99},{"version":"e6233e1c976265e85aa8ad76c3881febe6264cb06ae3136f0257e1eab4a6cc5a","impliedFormat":99},{"version":"2cdd50ddc49e2d608ee848fc4ab0db9a2716624fabb4209c7c683d87e54d79c5","impliedFormat":99},{"version":"e431d664338b8470abb1750d699c7dfcebb1a25434559ef85bb96f1e82de5972","impliedFormat":99},{"version":"2c4254139d037c3caca66ce291c1308c1b5092cfcb151eb25980db932dd3b01a","impliedFormat":99},{"version":"970ae00ed018cb96352dc3f37355ef9c2d9f8aa94d7174ccd6d0ed855e462097","impliedFormat":99},{"version":"d2f8dee457ef7660b604226d471d55d927c3051766bdd80353553837492635c3","impliedFormat":99},{"version":"110a503289a2ef76141ffff3ffceb9a1c3662c32748eb9f6777a2bd0866d6fb1","impliedFormat":99},{"version":"69bf2422313487956e4dacf049f30cb91b34968912058d244cb19e4baa24da97","impliedFormat":99},{"version":"310e6b62c493ce991624169a1c1904015769d947be88dc67e00adc7ebebcfa87","impliedFormat":99},{"version":"62fefda288160bf6e435b21cc03d3fbac11193d8d3bd0e82d86623cca7691c29","impliedFormat":99},{"version":"fcc46a8bcbf9bef21023bba1995160a25f0bc590ca3563ec44c315b4f4c1b18a","impliedFormat":99},{"version":"669573548930fb7d0a0761b827e203dc623581e21febf0be80fb02414f217d74","impliedFormat":99},{"version":"f974db5be6d7428044e19c2848e72495a9b56a8d33b6fcab392e7fb5328eb8df","impliedFormat":99},{"version":"aa348c4fb2f8ac77df855f07fb66281c9f6e71746fdff3b13c7932aa7642b788","impliedFormat":99},"5edbaeb449c5413f21324cec0b7bf728a99c34f9514ec4e3f91c2ca521e26d20",{"version":"db6d2d9daad8a6d83f281af12ce4355a20b9a3e71b82b9f57cddcca0a8964a96","impliedFormat":1},{"version":"cfe4ef4710c3786b6e23dae7c086c70b4f4835a2e4d77b75d39f9046106e83d3","impliedFormat":1},{"version":"cbea99888785d49bb630dcbb1613c73727f2b5a2cf02e1abcaab7bcf8d6bf3c5","impliedFormat":1},{"version":"3a8bddb66b659f6bd2ff641fc71df8a8165bafe0f4b799cc298be5cd3755bb20","impliedFormat":1},{"version":"a86f82d646a739041d6702101afa82dcb935c416dd93cbca7fd754fd0282ce1f","impliedFormat":1},{"version":"eb5b19b86227ace1d29ea4cf81387279d04bb34051e944bc53df69f58914b788","affectsGlobalScope":true,"impliedFormat":1},{"version":"ac51dd7d31333793807a6abaa5ae168512b6131bd41d9c5b98477fc3b7800f9f","impliedFormat":1},{"version":"87d9d29dbc745f182683f63187bf3d53fd8673e5fca38ad5eaab69798ed29fbc","impliedFormat":1},{"version":"09ddcfcfbe77a8232d155ca1030005106b1328f6210df43629d0be750da07c16","affectsGlobalScope":true,"impliedFormat":1},{"version":"8caa5c86be1b793cd5f599e27ecb34252c41e011980f7d61ae4989a149ff6ccc","impliedFormat":1},{"version":"f9fd93190acb1ffe0bc0fb395df979452f8d625071e9ffc8636e4dfb86ab2508","impliedFormat":1},{"version":"5f41fd8732a89e940c58ce22206e3df85745feb8983e2b4c6257fb8cbb118493","impliedFormat":1},{"version":"17ed71200119e86ccef2d96b73b02ce8854b76ad6bd21b5021d4269bec527b5f","impliedFormat":1},{"version":"1cfa8647d7d71cb03847d616bd79320abfc01ddea082a49569fda71ac5ece66b","impliedFormat":1},{"version":"bb7a61dd55dc4b9422d13da3a6bb9cc5e89be888ef23bbcf6558aa9726b89a1c","impliedFormat":1},{"version":"10595c7ff5094dd5b6a959ccb1c00e6a06441b4e10a87bc09c15f23755d34439","impliedFormat":1},{"version":"9620c1ff645afb4a9ab4044c85c26676f0a93e8c0e4b593aea03a89ccb47b6d0","impliedFormat":1},{"version":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","impliedFormat":1},{"version":"a9af0e608929aaf9ce96bd7a7b99c9360636c31d73670e4af09a09950df97841","impliedFormat":1},{"version":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","impliedFormat":1},{"version":"c86fe861cf1b4c46a0fb7d74dffe596cf679a2e5e8b1456881313170f092e3fa","impliedFormat":1},{"version":"08ed0b3f0166787f84a6606f80aa3b1388c7518d78912571b203817406e471da","impliedFormat":1},{"version":"47e5af2a841356a961f815e7c55d72554db0c11b4cba4d0caab91f8717846a94","impliedFormat":1},{"version":"65f43099ded6073336e697512d9b80f2d4fec3182b7b2316abf712e84104db00","impliedFormat":1},{"version":"bf24f6d35f7318e246010ffe9924395893c4e96d34324cde77151a73f078b9ad","impliedFormat":1},{"version":"f5f541902bf7ae0512a177295de9b6bcd6809ea38307a2c0a18bfca72212f368","impliedFormat":1},{"version":"2dad084c67e649f0f354739ec7df7c7df0779a28a4f55c97c6b6883ae850d1ce","impliedFormat":1},{"version":"fa5bbc7ab4130dd8cdc55ea294ec39f76f2bc507a0f75f4f873e38631a836ca7","impliedFormat":1},{"version":"df45ca1176e6ac211eae7ddf51336dc075c5314bc5c253651bae639defd5eec5","impliedFormat":1},{"version":"cf86de1054b843e484a3c9300d62fbc8c97e77f168bbffb131d560ca0474d4a8","impliedFormat":1},{"version":"196c960b12253fde69b204aa4fbf69470b26daf7a430855d7f94107a16495ab0","impliedFormat":1},{"version":"ee15ea5dd7a9fc9f5013832e5843031817a880bf0f24f37a29fd8337981aae07","impliedFormat":1},{"version":"b0decf4b6da3ebc52ea0c96095bdfaa8503acc4ac8e9081c5f2b0824835dd3bd","impliedFormat":1},{"version":"ca1b882a105a1972f82cc58e3be491e7d750a1eb074ffd13b198269f57ed9e1b","impliedFormat":1},{"version":"fc3e1c87b39e5ba1142f27ec089d1966da168c04a859a4f6aab64dceae162c2b","impliedFormat":1},{"version":"3b414b99a73171e1c4b7b7714e26b87d6c5cb03d200352da5342ab4088a54c85","impliedFormat":1},{"version":"74b2a5e5197bd0f2e0077a1ea7c07455bbea67b87b0869d9786d55104006784f","impliedFormat":1},{"version":"59bf32919de37809e101acffc120596a9e45fdbab1a99de5087f31fdc36e2f11","impliedFormat":1},{"version":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","impliedFormat":1},{"version":"faa03dffb64286e8304a2ca96dd1317a77db6bfc7b3fb385163648f67e535d77","impliedFormat":1},{"version":"c40c848daad198266370c1c72a7a8c3d18d2f50727c7859fcfefd3ff69a7f288","impliedFormat":1},{"version":"ac60bbee0d4235643cc52b57768b22de8c257c12bd8c2039860540cab1fa1d82","impliedFormat":1},{"version":"6428e6edd944ce6789afdf43f9376c1f2e4957eea34166177625aaff4c0da1a0","impliedFormat":1},{"version":"ada39cbb2748ab2873b7835c90c8d4620723aedf323550e8489f08220e477c7f","impliedFormat":1},{"version":"6e5f5cee603d67ee1ba6120815497909b73399842254fc1e77a0d5cdc51d8c9c","impliedFormat":1},{"version":"8dba67056cbb27628e9b9a1cba8e57036d359dceded0725c72a3abe4b6c79cd4","impliedFormat":1},{"version":"70f3814c457f54a7efe2d9ce9d2686de9250bb42eb7f4c539bd2280a42e52d33","impliedFormat":1},{"version":"154dd2e22e1e94d5bc4ff7726706bc0483760bae40506bdce780734f11f7ec47","impliedFormat":1},{"version":"ef61792acbfa8c27c9bd113f02731e66229f7d3a169e3c1993b508134f1a58e0","impliedFormat":1},{"version":"9c82171d836c47486074e4ca8e059735bf97b205e70b196535b5efd40cbe1bc5","impliedFormat":1},{"version":"0131e203d8560edb39678abe10db42564a068f98c4ebd1ed9ffe7279c78b3c81","impliedFormat":1},{"version":"f6404e7837b96da3ea4d38c4f1a3812c96c9dcdf264e93d5bdb199f983a3ef4b","impliedFormat":1},{"version":"c5426dbfc1cf90532f66965a7aa8c1136a78d4d0f96d8180ecbfc11d7722f1a5","impliedFormat":1},{"version":"65a15fc47900787c0bd18b603afb98d33ede930bed1798fc984d5ebb78b26cf9","impliedFormat":1},{"version":"9d202701f6e0744adb6314d03d2eb8fc994798fc83d91b691b75b07626a69801","impliedFormat":1},{"version":"de9d2df7663e64e3a91bf495f315a7577e23ba088f2949d5ce9ec96f44fba37d","impliedFormat":1},{"version":"c7af78a2ea7cb1cd009cfb5bdb48cd0b03dad3b54f6da7aab615c2e9e9d570c5","impliedFormat":1},{"version":"1ee45496b5f8bdee6f7abc233355898e5bf9bd51255db65f5ff7ede617ca0027","impliedFormat":1},{"version":"8b8f00491431fe82f060dfe8c7f2180a9fb239f3d851527db909b83230e75882","affectsGlobalScope":true,"impliedFormat":1},{"version":"db01d18853469bcb5601b9fc9826931cc84cc1a1944b33cad76fd6f1e3d8c544","affectsGlobalScope":true,"impliedFormat":1},{"version":"dba114fb6a32b355a9cfc26ca2276834d72fe0e94cd2c3494005547025015369","impliedFormat":1},{"version":"903e299a28282fa7b714586e28409ed73c3b63f5365519776bf78e8cf173db36","affectsGlobalScope":true,"impliedFormat":1},{"version":"fa6c12a7c0f6b84d512f200690bfc74819e99efae69e4c95c4cd30f6884c526e","impliedFormat":1},{"version":"f1c32f9ce9c497da4dc215c3bc84b722ea02497d35f9134db3bb40a8d918b92b","impliedFormat":1},{"version":"b73c319af2cc3ef8f6421308a250f328836531ea3761823b4cabbd133047aefa","affectsGlobalScope":true,"impliedFormat":1},{"version":"e433b0337b8106909e7953015e8fa3f2d30797cea27141d1c5b135365bb975a6","impliedFormat":1},{"version":"dd3900b24a6a8745efeb7ad27629c0f8a626470ac229c1d73f1fe29d67e44dca","impliedFormat":1},{"version":"ddff7fc6edbdc5163a09e22bf8df7bef75f75369ebd7ecea95ba55c4386e2441","impliedFormat":1},{"version":"106c6025f1d99fd468fd8bf6e5bda724e11e5905a4076c5d29790b6c3745e50c","impliedFormat":1},{"version":"ec29be0737d39268696edcec4f5e97ce26f449fa9b7afc2f0f99a86def34a418","impliedFormat":1},{"version":"aeab39e8e0b1a3b250434c3b2bb8f4d17bbec2a9dbce5f77e8a83569d3d2cbc2","impliedFormat":1},{"version":"ec6cba1c02c675e4dd173251b156792e8d3b0c816af6d6ad93f1a55d674591aa","impliedFormat":1},{"version":"b620391fe8060cf9bedc176a4d01366e6574d7a71e0ac0ab344a4e76576fcbb8","impliedFormat":1},{"version":"d729408dfde75b451530bcae944cf89ee8277e2a9df04d1f62f2abfd8b03c1e1","impliedFormat":1},{"version":"e15d3c84d5077bb4a3adee4c791022967b764dc41cb8fa3cfa44d4379b2c95f5","impliedFormat":1},{"version":"5f58e28cd22e8fc1ac1b3bc6b431869f1e7d0b39e2c21fbf79b9fa5195a85980","impliedFormat":1},{"version":"e1fc1a1045db5aa09366be2b330e4ce391550041fc3e925f60998ca0b647aa97","impliedFormat":1},{"version":"63533978dcda286422670f6e184ac516805a365fb37a086eeff4309e812f1402","impliedFormat":1},{"version":"43ba4f2fa8c698f5c304d21a3ef596741e8e85a810b7c1f9b692653791d8d97a","impliedFormat":1},{"version":"31fb49ef3aa3d76f0beb644984e01eab0ea222372ea9b49bb6533be5722d756c","impliedFormat":1},{"version":"33cd131e1461157e3e06b06916b5176e7a8ec3fce15a5cfe145e56de744e07d2","impliedFormat":1},{"version":"889ef863f90f4917221703781d9723278db4122d75596b01c429f7c363562b86","impliedFormat":1},{"version":"3556cfbab7b43da96d15a442ddbb970e1f2fc97876d055b6555d86d7ac57dae5","impliedFormat":1},{"version":"437751e0352c6e924ddf30e90849f1d9eb00ca78c94d58d6a37202ec84eb8393","impliedFormat":1},{"version":"48e8af7fdb2677a44522fd185d8c87deff4d36ee701ea003c6c780b1407a1397","impliedFormat":1},{"version":"d11308de5a36c7015bb73adb5ad1c1bdaac2baede4cc831a05cf85efa3cc7f2f","impliedFormat":1},{"version":"38e4684c22ed9319beda6765bab332c724103d3a966c2e5e1c5a49cf7007845f","impliedFormat":1},{"version":"f9812cfc220ecf7557183379531fa409acd249b9e5b9a145d0d52b76c20862de","affectsGlobalScope":true,"impliedFormat":1},{"version":"e650298721abc4f6ae851e60ae93ee8199791ceec4b544c3379862f81f43178c","impliedFormat":1},{"version":"2e4f37ffe8862b14d8e24ae8763daaa8340c0df0b859d9a9733def0eee7562d9","impliedFormat":1},{"version":"13283350547389802aa35d9f2188effaeac805499169a06ef5cd77ce2a0bd63f","impliedFormat":1},{"version":"680793958f6a70a44c8d9ae7d46b7a385361c69ac29dcab3ed761edce1c14ab8","impliedFormat":1},{"version":"6ac6715916fa75a1f7ebdfeacac09513b4d904b667d827b7535e84ff59679aff","impliedFormat":1},{"version":"b838d4c72740eb0afd284bf7575b74c624b105eff2e8c7b4aeead57e7ac320ff","impliedFormat":1},{"version":"913ddbba170240070bd5921b8f33ea780021bdf42fbdfcd4fcb2691b1884ddde","impliedFormat":1},{"version":"b4e6d416466999ff40d3fe5ceb95f7a8bfb7ac2262580287ac1a8391e5362431","impliedFormat":1},{"version":"5fe23bd829e6be57d41929ac374ee9551ccc3c44cee893167b7b5b77be708014","impliedFormat":1},{"version":"0a626484617019fcfbfc3c1bc1f9e84e2913f1adb73692aa9075817404fb41a1","impliedFormat":1},{"version":"438c7513b1df91dcef49b13cd7a1c4720f91a36e88c1df731661608b7c055f10","impliedFormat":1},{"version":"cf185cc4a9a6d397f416dd28cca95c227b29f0f27b160060a95c0e5e36cda865","impliedFormat":1},{"version":"0086f3e4ad898fd7ca56bb223098acfacf3fa065595182aaf0f6c4a6a95e6fbd","impliedFormat":1},{"version":"efaa078e392f9abda3ee8ade3f3762ab77f9c50b184e6883063a911742a4c96a","impliedFormat":1},{"version":"54a8bb487e1dc04591a280e7a673cdfb272c83f61e28d8a64cf1ac2e63c35c51","impliedFormat":1},{"version":"021a9498000497497fd693dd315325484c58a71b5929e2bbb91f419b04b24cea","impliedFormat":1},{"version":"9385cdc09850950bc9b59cca445a3ceb6fcca32b54e7b626e746912e489e535e","impliedFormat":1},{"version":"2894c56cad581928bb37607810af011764a2f511f575d28c9f4af0f2ef02d1ab","impliedFormat":1},{"version":"0a72186f94215d020cb386f7dca81d7495ab6c17066eb07d0f44a5bf33c1b21a","impliedFormat":1},{"version":"84124384abae2f6f66b7fbfc03862d0c2c0b71b826f7dbf42c8085d31f1d3f95","impliedFormat":1},{"version":"63a8e96f65a22604eae82737e409d1536e69a467bb738bec505f4f97cce9d878","impliedFormat":1},{"version":"3fd78152a7031315478f159c6a5872c712ece6f01212c78ea82aef21cb0726e2","impliedFormat":1},{"version":"b01bd582a6e41457bc56e6f0f9de4cb17f33f5f3843a7cf8210ac9c18472fb0f","impliedFormat":1},{"version":"58b49e5c1def740360b5ae22ae2405cfac295fee74abd88d74ac4ea42502dc03","impliedFormat":1},{"version":"512fc15cca3a35b8dbbf6e23fe9d07e6f87ad03c895acffd3087ce09f352aad0","impliedFormat":1},{"version":"9a0946d15a005832e432ea0cd4da71b57797efb25b755cc07f32274296d62355","impliedFormat":1},{"version":"a52ff6c0a149e9f370372fc3c715d7f2beee1f3bab7980e271a7ab7d313ec677","impliedFormat":1},{"version":"fd933f824347f9edd919618a76cdb6a0c0085c538115d9a287fa0c7f59957ab3","impliedFormat":1},{"version":"6ac6715916fa75a1f7ebdfeacac09513b4d904b667d827b7535e84ff59679aff","impliedFormat":1},{"version":"6a1aa3e55bdc50503956c5cd09ae4cd72e3072692d742816f65c66ca14f4dfdd","impliedFormat":1},{"version":"ab75cfd9c4f93ffd601f7ca1753d6a9d953bbedfbd7a5b3f0436ac8a1de60dfa","impliedFormat":1},{"version":"f95180f03d827525ca4f990f49e17ec67198c316dd000afbe564655141f725cd","impliedFormat":1},{"version":"b73cbf0a72c8800cf8f96a9acfe94f3ad32ca71342a8908b8ae484d61113f647","impliedFormat":1},{"version":"bae6dd176832f6423966647382c0d7ba9e63f8c167522f09a982f086cd4e8b23","impliedFormat":1},{"version":"1364f64d2fb03bbb514edc42224abd576c064f89be6a990136774ecdd881a1da","impliedFormat":1},{"version":"c9958eb32126a3843deedda8c22fb97024aa5d6dd588b90af2d7f2bfac540f23","impliedFormat":1},{"version":"950fb67a59be4c2dbe69a5786292e60a5cb0e8612e0e223537784c731af55db1","impliedFormat":1},{"version":"e927c2c13c4eaf0a7f17e6022eee8519eb29ef42c4c13a31e81a611ab8c95577","impliedFormat":1},{"version":"07ca44e8d8288e69afdec7a31fa408ce6ab90d4f3d620006701d5544646da6aa","impliedFormat":1},{"version":"70246ad95ad8a22bdfe806cb5d383a26c0c6e58e7207ab9c431f1cb175aca657","impliedFormat":1},{"version":"f00f3aa5d64ff46e600648b55a79dcd1333458f7a10da2ed594d9f0a44b76d0b","impliedFormat":1},{"version":"772d8d5eb158b6c92412c03228bd9902ccb1457d7a705b8129814a5d1a6308fc","impliedFormat":1},{"version":"4e4475fba4ed93a72f167b061cd94a2e171b82695c56de9899275e880e06ba41","impliedFormat":1},{"version":"97c5f5d580ab2e4decd0a3135204050f9b97cd7908c5a8fbc041eadede79b2fa","impliedFormat":1},{"version":"c99a3a5f2215d5b9d735aa04cec6e61ed079d8c0263248e298ffe4604d4d0624","impliedFormat":1},{"version":"49b2375c586882c3ac7f57eba86680ff9742a8d8cb2fe25fe54d1b9673690d41","impliedFormat":1},{"version":"802e797bcab5663b2c9f63f51bdf67eff7c41bc64c0fd65e6da3e7941359e2f7","impliedFormat":1},{"version":"847e160d709c74cc714fbe1f99c41d3425b74cd47b1be133df1623cd87014089","impliedFormat":1},{"version":"9fee04f1e1afa50524862289b9f0b0fdc3735b80e2a0d684cec3b9ff3d94cecc","impliedFormat":1},{"version":"5cdc27fbc5c166fc5c763a30ac21cbac9859dc5ba795d3230db6d4e52a1965bb","impliedFormat":1},{"version":"6459054aabb306821a043e02b89d54da508e3a6966601a41e71c166e4ea1474f","impliedFormat":1},{"version":"f416c9c3eee9d47ff49132c34f96b9180e50485d435d5748f0e8b72521d28d2e","impliedFormat":1},{"version":"05c97cddbaf99978f83d96de2d8af86aded9332592f08ce4a284d72d0952c391","impliedFormat":1},{"version":"14e5cdec6f8ae82dfd0694e64903a0a54abdfe37e1d966de3d4128362acbf35f","impliedFormat":1},{"version":"bbc183d2d69f4b59fd4dd8799ffdf4eb91173d1c4ad71cce91a3811c021bf80c","impliedFormat":1},{"version":"7b6ff760c8a240b40dab6e4419b989f06a5b782f4710d2967e67c695ef3e93c4","impliedFormat":1},{"version":"8dbc4134a4b3623fc476be5f36de35c40f2768e2e3d9ed437e0d5f1c4cd850f6","impliedFormat":1},{"version":"4e06330a84dec7287f7ebdd64978f41a9f70a668d3b5edc69d5d4a50b9b376bb","impliedFormat":1},{"version":"65bfa72967fbe9fc33353e1ac03f0480aa2e2ea346d61ff3ea997dfd850f641a","impliedFormat":1},{"version":"c06f0bb92d1a1a5a6c6e4b5389a5664d96d09c31673296cb7da5fe945d54d786","impliedFormat":1},{"version":"f974e4a06953682a2c15d5bd5114c0284d5abf8bc0fe4da25cb9159427b70072","impliedFormat":1},{"version":"872caaa31423f4345983d643e4649fb30f548e9883a334d6d1c5fff68ede22d4","impliedFormat":1},{"version":"94404c4a878fe291e7578a2a80264c6f18e9f1933fbb57e48f0eb368672e389c","impliedFormat":1},{"version":"5c1b7f03aa88be854bc15810bfd5bd5a1943c5a7620e1c53eddd2a013996343e","impliedFormat":1},{"version":"09dfc64fcd6a2785867f2368419859a6cc5a8d4e73cbe2538f205b1642eb0f51","impliedFormat":1},{"version":"bcf6f0a323653e72199105a9316d91463ad4744c546d1271310818b8cef7c608","impliedFormat":1},{"version":"01aa917531e116485beca44a14970834687b857757159769c16b228eb1e49c5f","impliedFormat":1},{"version":"351475f9c874c62f9b45b1f0dc7e2704e80dfd5f1af83a3a9f841f9dfe5b2912","impliedFormat":1},{"version":"ac457ad39e531b7649e7b40ee5847606eac64e236efd76c5d12db95bf4eacd17","impliedFormat":1},{"version":"187a6fdbdecb972510b7555f3caacb44b58415da8d5825d03a583c4b73fde4cf","impliedFormat":1},{"version":"d4c3250105a612202289b3a266bb7e323db144f6b9414f9dea85c531c098b811","impliedFormat":1},{"version":"95b444b8c311f2084f0fb51c616163f950fb2e35f4eaa07878f313a2d36c98a4","impliedFormat":1},{"version":"741067675daa6d4334a2dc80a4452ca3850e89d5852e330db7cb2b5f867173b1","impliedFormat":1},{"version":"f8acecec1114f11690956e007d920044799aefeb3cece9e7f4b1f8a1d542b2c9","impliedFormat":1},{"version":"178071ccd043967a58c5d1a032db0ddf9bd139e7920766b537d9783e88eb615e","impliedFormat":1},{"version":"3a17f09634c50cce884721f54fd9e7b98e03ac505889c560876291fcf8a09e90","impliedFormat":1},{"version":"32531dfbb0cdc4525296648f53b2b5c39b64282791e2a8c765712e49e6461046","impliedFormat":1},{"version":"0ce1b2237c1c3df49748d61568160d780d7b26693bd9feb3acb0744a152cd86d","impliedFormat":1},{"version":"e489985388e2c71d3542612685b4a7db326922b57ac880f299da7026a4e8a117","impliedFormat":1},{"version":"5cad4158616d7793296dd41e22e1257440910ea8d01c7b75045d4dfb20c5a41a","impliedFormat":1},{"version":"04d3aad777b6af5bd000bfc409907a159fe77e190b9d368da4ba649cdc28d39e","affectsGlobalScope":true,"impliedFormat":1},{"version":"74efc1d6523bd57eb159c18d805db4ead810626bc5bc7002a2c7f483044b2e0f","impliedFormat":1},{"version":"19252079538942a69be1645e153f7dbbc1ef56b4f983c633bf31fe26aeac32cd","impliedFormat":1},{"version":"bc11f3ac00ac060462597add171220aed628c393f2782ac75dd29ff1e0db871c","impliedFormat":1},{"version":"ea53732769832d0f127ae16620bd5345991d26bf0b74e85e41b61b27d74ea90f","impliedFormat":1},{"version":"61888522cec948102eba94d831c873200aa97d00d8989fdfd2a3e0ee75ec65a2","impliedFormat":1},{"version":"4e10622f89fea7b05dd9b52fb65e1e2b5cbd96d4cca3d9e1a60bb7f8a9cb86a1","impliedFormat":1},{"version":"c0eeaaa67c85c3bb6c52b629ebbfd3b2292dc67e8c0ffda2fc6cd2f78dc471e6","impliedFormat":1},{"version":"4b7f74b772140395e7af67c4841be1ab867c11b3b82a51b1aeb692822b76c872","impliedFormat":1},{"version":"27be6622e2922a1b412eb057faa854831b95db9db5035c3f6d4b677b902ab3b7","impliedFormat":1},{"version":"b95a6f019095dd1d48fd04965b50dfd63e5743a6e75478343c46d2582a5132bf","impliedFormat":99},{"version":"c2008605e78208cfa9cd70bd29856b72dda7ad89df5dc895920f8e10bcb9cd0a","impliedFormat":99},{"version":"b97cb5616d2ab82a98ec9ada7b9e9cabb1f5da880ec50ea2b8dc5baa4cbf3c16","impliedFormat":99},{"version":"d23df9ff06ae8bf1dcb7cc933e97ae7da418ac77749fecee758bb43a8d69f840","affectsGlobalScope":true,"impliedFormat":1},{"version":"7bb53546e9bd6e3f22804497a41d4b885674e7b15b7d64c7d3f83722dfd2b456","impliedFormat":1},{"version":"4083e6d84bfe72b0835b600185c7b7ce321da3d6053f866859185eefc161e7a0","impliedFormat":1},{"version":"b883e245dc30c73b655ffe175712cac82981fc999d6284685f0ed7c1dac8aa6f","impliedFormat":1},{"version":"626e3504b81883fa94578c2a97eff345fadc5eae17a57c39f585655eef5b8272","impliedFormat":1},{"version":"e9a15eeba29ceb0ee109dd5e0282d2877d8165d87251f2ea9741a82685a25c61","impliedFormat":1},{"version":"c6cb06cc021d9149301f3c51762a387f9d7571feed74273b157d934c56857fac","impliedFormat":1},{"version":"cd7c133395a1c72e7c9e546f62292f839819f50a8aa46050f8588b63ef56df88","impliedFormat":1},{"version":"196f5f74208ce4accea017450ed2abc9ce4ab13c29a9ea543db4c2d715a19183","impliedFormat":1},{"version":"4687c961ab2e3107379f139d22932253afb7dd52e75a18890e70d4a376cdf5d9","impliedFormat":1},{"version":"ae8cfe2e3bdef3705fc294d07869a0ab8a52d9b623d1cc0482b6fc2be262b015","impliedFormat":1},{"version":"94c8e9c00244bbf1c868ca526b12b4db1fab144e3f5e18af3591b5b471854157","impliedFormat":1},{"version":"827d576995f67a6205c0f048ae32f6a1cf7bda9a7a76917ab286ef11d7987fd7","impliedFormat":1},{"version":"cb5dc83310a61d2bb351ddcdcaa6ec1cf60cc965d26ce6f156a28b4062e96ab2","impliedFormat":1},{"version":"0091cb2456a823e123fe76faa8b94dea81db421770d9a9c9ade1b111abe0fcd1","impliedFormat":1},{"version":"034d811fd7fb2262ad35b21df0ecab14fdd513e25dbf563572068e3f083957d9","impliedFormat":1},{"version":"298bcc906dd21d62b56731f9233795cd11d88e062329f5df7cdb4e499207cdd4","impliedFormat":1},{"version":"f7e64be58c24f2f0b7116bed8f8c17e6543ddcdc1f46861d5c54217b4a47d731","impliedFormat":1},{"version":"966394e0405e675ca1282edbfa5140df86cb6dc025e0f957985f059fe4b9d5d6","impliedFormat":1},{"version":"b0587deb3f251b7ad289240c54b7c41161bb6488807d1f713e0a14c540cbcaee","impliedFormat":1},{"version":"4254aab77d0092cab52b34c2e0ab235f24f82a5e557f11d5409ae02213386e29","impliedFormat":1},{"version":"19db45929fad543b26b12504ee4e3ff7d9a8bddc1fc3ed39723c2259e3a4590f","impliedFormat":1},{"version":"b21934bebe4cd01c02953ab8d17be4d33d69057afdb5469be3956e84a09a8d99","impliedFormat":1},{"version":"b2b734c414d440c92a17fd409fa8dac89f425031a6fc7843bac765c6c174d1ca","impliedFormat":1},{"version":"239f39e8ad95065f5188a7acd8dbefbbbf94d9e00c460ffdc331e24bc1f63a54","impliedFormat":1},{"version":"d44f78893cb79e00e16a028e3023a65c1f2968352378e8e323f8c8f88b8da495","impliedFormat":1},{"version":"32afc9daae92391cb4efeb0d2dac779dc0fb17c69be0eb171fd5ed7f7908eeb4","impliedFormat":1},{"version":"b835c6e093ad9cda87d376c248735f7e4081f64d304b7c54a688f1276875cbf0","impliedFormat":1},{"version":"a9eabe1d0b20e967a18758a77884fbd61b897d72a57ddd9bf7ea6ef1a3f4514b","impliedFormat":1},{"version":"64c5059e7d7a80fe99d7dad639f3ba765f8d5b42c5b265275d7cd68f8426be75","impliedFormat":1},{"version":"05dc1970dc02c54db14d23ff7a30af00efbd7735313aa8af45c4fd4f5c3d3a33","impliedFormat":1},{"version":"a0caf07fe750954ad4cf079c5cf036be2191a758c2700424085ffde6af60d185","impliedFormat":1},{"version":"1ea59d0d71022de8ea1c98a3f88d452ad5701c7f85e74ddaa0b3b9a34ed0e81c","impliedFormat":1},{"version":"eab89b3aa37e9e48b2679f4abe685d56ac371daa8fbe68526c6b0c914eb28474","impliedFormat":1},"afd06285570d23683c90fda93bf0a930e1ba88404f10f8b5a8921f9466e53914","607f650cadc7d00a597844685af532651a9e3a963029a0ad6beb64897bda81d1",{"version":"21247c958d397091ec30e63b27294baa1d1434c333da4fda697743190311dc62","impliedFormat":1},{"version":"332ec432bb359068d3e2e3453db3a1c0df93cce0d8f65f9627bc1642131f401a","impliedFormat":1},{"version":"d5eb5865d4cbaa9985cc3cfb920b230cdcf3363f1e70903a08dc4baab80b0ce1","impliedFormat":1},{"version":"51ebca098538b252953b1ef83c165f25b52271bfb6049cd09d197dddd4cd43c5","impliedFormat":1},"0527b3f27fc4275bfb733b960fc6175e503abc1b7753a07ad8db4d832669d78e",{"version":"3026abd48e5e312f2328629ede6e0f770d21c3cd32cee705c450e589d015ee09","impliedFormat":1},{"version":"8b140b398a6afbd17cc97c38aea5274b2f7f39b1ae5b62952cfe65bf493e3e75","impliedFormat":1},{"version":"7663d2c19ce5ef8288c790edba3d45af54e58c84f1b37b1249f6d49d962f3d91","impliedFormat":1},"44c2984e683d553f0387eaf0c3764832d299757feb6f7c390f85ff7855d98efd","c9f61735a51e1a5be4a0b57cbe9c971e50425fb061a76cd2e9637752c10af81b","0d340d6162d9f425cc282069198f365414eb96c15fd6587613d823ba557cb026",{"version":"d3cfde44f8089768ebb08098c96d01ca260b88bccf238d55eee93f1c620ff5a5","impliedFormat":1},{"version":"293eadad9dead44c6fd1db6de552663c33f215c55a1bfa2802a1bceed88ff0ec","impliedFormat":1},{"version":"833e92c058d033cde3f29a6c7603f517001d1ddd8020bc94d2067a3bc69b2a8e","impliedFormat":1},{"version":"08b2fae7b0f553ad9f79faec864b179fc58bc172e295a70943e8585dd85f600c","impliedFormat":1},{"version":"f12edf1672a94c578eca32216839604f1e1c16b40a1896198deabf99c882b340","impliedFormat":1},{"version":"e3498cf5e428e6c6b9e97bd88736f26d6cf147dedbfa5a8ad3ed8e05e059af8a","impliedFormat":1},{"version":"dba3f34531fd9b1b6e072928b6f885aa4d28dd6789cbd0e93563d43f4b62da53","impliedFormat":1},{"version":"f672c876c1a04a223cf2023b3d91e8a52bb1544c576b81bf64a8fec82be9969c","impliedFormat":1},{"version":"e4b03ddcf8563b1c0aee782a185286ed85a255ce8a30df8453aade2188bbc904","impliedFormat":1},{"version":"2329d90062487e1eaca87b5e06abcbbeeecf80a82f65f949fd332cfcf824b87b","impliedFormat":1},{"version":"25b3f581e12ede11e5739f57a86e8668fbc0124f6649506def306cad2c59d262","impliedFormat":1},{"version":"4fdb529707247a1a917a4626bfb6a293d52cd8ee57ccf03830ec91d39d606d6d","impliedFormat":1},{"version":"a9ebb67d6bbead6044b43714b50dcb77b8f7541ffe803046fdec1714c1eba206","impliedFormat":1},{"version":"5780b706cece027f0d4444fbb4e1af62dc51e19da7c3d3719f67b22b033859b9","impliedFormat":1},"4a46f580aedf62cde7e2cc496c998b61b561ec9f3e7ea54ec40cd87ba579cb93","10c1960c0831368bea9d21d5fbee0e98d52d8be7e56cbf45d691a5265fda0bc9","280139959bfa0cfdd218dc84a85168d7c2bd29effed3ca33bf84a950628c10a1","ea29fa4e333aff713cf77459d8d8b5cbde017a5e78f18b053e31cbfc953b8029","841d0187b8e1a97616fb3475e830378951eb1e620942d74f2c9f71832c865adb",{"version":"a3d3f704c5339a36da3ca8c62b29072f87e86c783b8452d235992142ec71aa2d","impliedFormat":1},"aba5372318c8172b0e33d0bfc08d330c0d4639b6949f8776403064d4c4d4a2c1","f147775e211844bdeb4dbdc5d90b859affb252723945adb3e42e8b9812ab5d14","dee6524a9468250db44fa6ea5a24e6f9e64b847139efc3f2857571b75370a62d","35b2b3670550c80d32c0dcd53ee36689d43c3ec343b7a4b59a3145e67c276904","9c78f4317062c9b2dd8ef01062103951a33a69098767780b064b9e264c92a2be",{"version":"0309a01650023994ed96edbd675ea4fdc3779a823ce716ad876cc77afb792b62","impliedFormat":99},{"version":"f13d7beeea58e219daef3a40e0dc4f2bd7d9581ac04cedec236102a12dfd2090","impliedFormat":99},{"version":"48c411efce1848d1ed55de41d7deb93cbf7c04080912fd87aa517ed25ef42639","affectsGlobalScope":true,"impliedFormat":1},{"version":"a094636c05f3e75cb072684dd42cd25a4c1324bec4a866706c85c04cecd49613","affectsGlobalScope":true,"impliedFormat":99},{"version":"fe2d63fcfdde197391b6b70daf7be8c02a60afa90754a5f4a04bdc367f62793d","impliedFormat":99},{"version":"9a3e2c85ec1ab7a0874a19814cc73c691b716282cb727914093089c5a8475955","impliedFormat":99},{"version":"cbdc781d2429935c9c42acd680f2a53a9f633e8de03290ec6ea818e4f7bff19a","impliedFormat":99},{"version":"9f6d9f5dd710922f82f69abf9a324e28122b5f31ae6f6ce78427716db30a377e","impliedFormat":99},{"version":"ac2414a284bdecfd6ab7b87578744ab056cd04dd574b17853cd76830ef5b72f2","impliedFormat":99},{"version":"c3f921bbc9d2e65bd503a56fbc66da910e68467baedb0b9db0cc939e1876c0d7","impliedFormat":99},{"version":"dd51e53752b310bd20c9b1a87bbf12b1fe2be7fe40f505b43199496481096275","impliedFormat":1},{"version":"a87be4662442b3feeffc331ecafe6b36cafd08727e2d7f2425a5099577e7fd18","impliedFormat":1},{"version":"cd4cd9220a1ba793bc935e76d8e5481c110a90d9868ae7866a182ee71cdb6abb","impliedFormat":1},{"version":"0a7fb8619b10bc05fd933ca9ac1c8b2ab2220be7a57b57565c3ac158595494ef","impliedFormat":1},{"version":"c4a5f91feb9c5a6b2a91089d959c38391b79a961db3b9cc73b8877d57ad7dcdc","impliedFormat":1},{"version":"0cc99fbb161d78729d71fad66c6c363e3095862d6277160f29fa960744b785c6","affectsGlobalScope":true,"impliedFormat":99},"aa136d97f7af953dd998d69f7084b82093fca03d37fe887ef20330e255485d19","81a94071dd7270f264a44aff20040285c3b8d29ef888568b38e75838f84ea04b","baa6ea0275f553db8133aaf08428dbb00b73186ee97c76fc1571981fb8b0ec48","4539321dfe13769ef00ba1f9f20cfe943aaa0df71d6d08d6655675d15455251c","204950158995634ac853bb0e48c0adfb2bbb49448896a385bbb46d482e27320a","2bbdb7e28ebdcad26c0d7728c79454be6d592b8a66257e22cac96845a73da68e","b253fe0f7b786de1f934aa748bed3f89939ec65ba7c961b76e97c74d29c0b5ce",{"version":"0990a7576222f248f0a3b888adcb7389f957928ce2afb1cd5128169086ff4d29","impliedFormat":1},{"version":"cc69795d9954ee4ad57545b10c7bf1a7260d990231b1685c147ea71a6faa265c","impliedFormat":1},{"version":"8bc6c94ff4f2af1f4023b7bb2379b08d3d7dd80c698c9f0b07431ea16101f05f","impliedFormat":1},{"version":"1b61d259de5350f8b1e5db06290d31eaebebc6baafd5f79d314b5af9256d7153","impliedFormat":1},{"version":"57194e1f007f3f2cbef26fa299d4c6b21f4623a2eddc63dfeef79e38e187a36e","impliedFormat":1},{"version":"0f6666b58e9276ac3a38fdc80993d19208442d6027ab885580d93aec76b4ef00","impliedFormat":1},{"version":"05fd364b8ef02fb1e174fbac8b825bdb1e5a36a016997c8e421f5fab0a6da0a0","impliedFormat":1},{"version":"616775f16134fa9d01fc677ad3f76e68c051a056c22ab552c64cc281a9686790","impliedFormat":1},{"version":"65c24a8baa2cca1de069a0ba9fba82a173690f52d7e2d0f1f7542d59d5eb4db0","impliedFormat":1},{"version":"f9fe6af238339a0e5f7563acee3178f51db37f32a2e7c09f85273098cee7ec49","impliedFormat":1},{"version":"3b0b1d352b8d2e47f1c4df4fb0678702aee071155b12ef0185fce9eb4fa4af1e","impliedFormat":1},{"version":"77e71242e71ebf8528c5802993697878f0533db8f2299b4d36aa015bae08a79c","impliedFormat":1},{"version":"a344403e7a7384e0e7093942533d309194ad0a53eca2a3100c0b0ab4d3932773","impliedFormat":1},{"version":"b7fff2d004c5879cae335db8f954eb1d61242d9f2d28515e67902032723caeab","impliedFormat":1},{"version":"5f3dc10ae646f375776b4e028d2bed039a93eebbba105694d8b910feebbe8b9c","impliedFormat":1},{"version":"bb18bf4a61a17b4a6199eb3938ecfa4a59eb7c40843ad4a82b975ab6f7e3d925","impliedFormat":1},{"version":"4545c1a1ceca170d5d83452dd7c4994644c35cf676a671412601689d9a62da35","impliedFormat":1},{"version":"e9b6fc05f536dfddcdc65dbcf04e09391b1c968ab967382e48924f5cb90d88e1","impliedFormat":1},{"version":"a2d648d333cf67b9aeac5d81a1a379d563a8ffa91ddd61c6179f68de724260ff","impliedFormat":1},{"version":"2b664c3cc544d0e35276e1fb2d4989f7d4b4027ffc64da34ec83a6ccf2e5c528","impliedFormat":1},{"version":"a3f41ed1b4f2fc3049394b945a68ae4fdefd49fa1739c32f149d32c0545d67f5","impliedFormat":1},{"version":"3cd8f0464e0939b47bfccbb9bb474a6d87d57210e304029cd8eb59c63a81935d","impliedFormat":1},{"version":"47699512e6d8bebf7be488182427189f999affe3addc1c87c882d36b7f2d0b0e","impliedFormat":1},{"version":"5cce3b975cdb72b57ae7de745b3c5de5790781ee88bcb41ba142f07c0fa02e97","impliedFormat":1},{"version":"00bd6ebe607246b45296aa2b805bd6a58c859acecda154bfa91f5334d7c175c6","impliedFormat":1},{"version":"ad036a85efcd9e5b4f7dd5c1a7362c8478f9a3b6c3554654ca24a29aa850a9c5","impliedFormat":1},{"version":"fedebeae32c5cdd1a85b4e0504a01996e4a8adf3dfa72876920d3dd6e42978e7","impliedFormat":1},{"version":"0d28b974a7605c4eda20c943b3fa9ae16cb452c1666fc9b8c341b879992c7612","impliedFormat":1},{"version":"cdf21eee8007e339b1b9945abf4a7b44930b1d695cc528459e68a3adc39a622e","impliedFormat":1},{"version":"db036c56f79186da50af66511d37d9fe77fa6793381927292d17f81f787bb195","impliedFormat":1},{"version":"87ac2fb61e629e777f4d161dff534c2023ee15afd9cb3b1589b9b1f014e75c58","impliedFormat":1},{"version":"13c8b4348db91e2f7d694adc17e7438e6776bc506d5c8f5de9ad9989707fa3fe","impliedFormat":1},{"version":"3c1051617aa50b38e9efaabce25e10a5dd9b1f42e372ef0e8a674076a68742ed","impliedFormat":1},{"version":"07a3e20cdcb0f1182f452c0410606711fbea922ca76929a41aacb01104bc0d27","impliedFormat":1},{"version":"1de80059b8078ea5749941c9f863aa970b4735bdbb003be4925c853a8b6b4450","impliedFormat":1},{"version":"1d079c37fa53e3c21ed3fa214a27507bda9991f2a41458705b19ed8c2b61173d","impliedFormat":1},{"version":"4cd4b6b1279e9d744a3825cbd7757bbefe7f0708f3f1069179ad535f19e8ed2c","impliedFormat":1},{"version":"5835a6e0d7cd2738e56b671af0e561e7c1b4fb77751383672f4b009f4e161d70","impliedFormat":1},{"version":"040c71dde2c406f869ad2f41e8d4ce579cc60c8dbe5aa0dd8962ac943b846572","affectsGlobalScope":true,"impliedFormat":1},{"version":"3586f5ea3cc27083a17bd5c9059ede9421d587286d5a47f4341a4c2d00e4fa91","impliedFormat":1},{"version":"a6df929821e62f4719551f7955b9f42c0cd53c1370aec2dd322e24196a7dfe33","impliedFormat":1},"5c42ce421931a51eedb5f1f6d1938f6f5b3a5d3b6ed5071d907f8ff2152fe123","6432e96dc337521974c587ea19b9f9d6d772a6dcc4b0d74c8a5a33a9542eb9da","233e1358146d760b9a8c0486436bd73a248a153f1225b4507aafea406fdae213","e5772c483bca1dd754929e697e83b43da0a0c25bb5ab685c0a6989dfc7ee5c1a","7f4e7a3139c7f182eb529d090809ee94500dd24ef246445370f00a163b81b820","16e093cb0d12f06597756a5a28b89dfcb878b0a927a9727d4d57c8ba4eefcdc9","10898dc34736b647239cf7c5a786bb47150b4b48a5231b38cd766052e188ffbc","932b6231842d8758418f6d8c6444761f9e07a59af42d455417d1a1f5f1bbb411","ad655b8e3708da02f4800dc4918622a70b598cfab12159fcd70f9a897f47e6da","c933aa6e5aa83fa9fcf4f257959076dafc638bab9b64ef77ffdb5912d55c3a1b","3fb88f1f8f10c6287e6ef2fb8fb1a23894149e014631e58576d02662eebf293b","293659c742feedcfa1f9ae29088fe767049ec87a431534390454edd7894d8e36","dd9bfe6f9f9397eab911a3b25c809336d6ed5c88c936cf14968ab3874ada4fdc",{"version":"96d14f21b7652903852eef49379d04dbda28c16ed36468f8c9fa08f7c14c9538","impliedFormat":1}],"root":[107,252,468,469,474,[478,480],[495,499],[501,505],[522,528],[570,582]],"options":{"allowJs":false,"esModuleInterop":true,"jsx":1,"module":99,"skipLibCheck":true,"strict":true,"target":4},"referencedMap":[[472,1],[471,2],[423,3],[473,4],[470,3],[500,3],[208,3],[583,3],[156,5],[157,5],[158,6],[113,7],[159,8],[160,9],[161,10],[108,3],[111,11],[109,3],[110,3],[162,12],[163,13],[164,14],[165,15],[166,16],[167,17],[168,17],[169,18],[170,19],[171,20],[172,21],[114,3],[112,3],[173,22],[174,23],[175,24],[207,25],[176,26],[177,27],[178,28],[179,29],[180,30],[181,31],[182,32],[183,33],[184,34],[185,35],[186,35],[187,36],[188,3],[189,37],[191,38],[190,39],[192,40],[193,41],[194,42],[195,43],[196,44],[197,45],[198,46],[199,47],[200,48],[201,49],[202,50],[203,51],[204,52],[115,3],[116,3],[117,3],[155,53],[205,54],[206,55],[260,3],[266,56],[267,57],[265,58],[263,59],[264,60],[258,3],[261,61],[346,58],[508,3],[509,62],[510,63],[513,64],[512,3],[220,3],[231,65],[226,66],[229,67],[244,68],[233,3],[236,69],[235,70],[247,70],[234,71],[511,3],[228,72],[230,72],[222,73],[225,74],[241,73],[227,75],[221,3],[259,3],[215,3],[518,76],[520,77],[519,78],[517,79],[516,3],[467,80],[436,81],[446,81],[437,81],[447,81],[438,81],[439,81],[454,81],[453,81],[455,81],[456,81],[448,81],[440,81],[449,81],[441,81],[450,81],[442,81],[444,81],[452,82],[445,81],[451,82],[457,82],[443,81],[458,81],[463,81],[464,81],[459,81],[435,3],[465,3],[461,81],[460,81],[462,81],[466,81],[535,83],[537,84],[541,85],[543,86],[274,87],[293,88],[397,89],[325,3],[400,90],[361,91],[370,92],[398,93],[275,94],[324,3],[326,95],[399,96],[300,97],[276,98],[305,97],[294,97],[257,97],[352,99],[353,100],[283,3],[349,101],[354,102],[475,103],[347,102],[476,104],[331,3],[350,105],[562,106],[561,107],[356,102],[560,3],[558,3],[559,108],[351,58],[338,109],[339,110],[348,111],[365,112],[366,113],[355,114],[333,115],[334,116],[553,117],[556,118],[312,119],[311,120],[310,121],[565,58],[309,122],[287,3],[429,3],[432,3],[431,58],[433,123],[253,3],[391,3],[292,124],[255,125],[414,3],[415,3],[417,3],[420,126],[416,3],[418,127],[419,127],[273,3],[291,3],[536,128],[544,129],[548,130],[269,131],[341,132],[340,3],[332,115],[360,133],[358,134],[357,3],[359,3],[364,135],[336,136],[268,137],[298,138],[388,139],[279,140],[425,141],[254,89],[402,142],[412,143],[401,3],[411,144],[299,3],[285,145],[379,146],[378,3],[385,147],[387,148],[380,149],[384,150],[386,147],[383,149],[382,147],[381,149],[321,151],[306,151],[373,152],[307,152],[281,153],[280,3],[377,154],[376,155],[375,156],[374,157],[282,158],[345,159],[362,160],[344,161],[369,162],[371,163],[368,161],[301,158],[262,3],[389,164],[327,165],[363,3],[410,166],[330,167],[405,168],[277,3],[406,169],[408,170],[409,171],[392,3],[404,140],[303,172],[390,173],[413,174],[270,3],[272,3],[278,175],[372,176],[284,177],[271,3],[329,178],[328,179],[286,180],[337,181],[335,182],[288,183],[427,184],[430,3],[426,185],[289,186],[539,3],[538,3],[540,3],[428,3],[290,187],[343,58],[534,3],[367,188],[313,3],[323,189],[302,3],[546,58],[552,190],[320,58],[550,102],[319,191],[422,192],[318,190],[256,3],[554,193],[316,58],[317,58],[308,3],[322,3],[315,194],[314,195],[304,196],[297,114],[407,3],[296,197],[295,3],[542,3],[342,58],[424,198],[529,3],[533,199],[530,58],[531,3],[532,3],[403,200],[396,201],[395,3],[394,202],[393,3],[545,203],[547,204],[549,205],[551,206],[477,207],[555,208],[569,209],[557,210],[563,211],[564,212],[566,213],[434,214],[568,3],[567,215],[421,216],[99,217],[97,218],[98,219],[86,220],[87,218],[94,221],[85,222],[90,223],[100,3],[91,224],[96,225],[102,226],[101,227],[84,228],[92,229],[93,230],[88,231],[95,217],[89,232],[210,233],[209,234],[83,3],[105,235],[104,3],[103,3],[106,236],[245,3],[223,3],[224,237],[81,3],[82,3],[13,3],[14,3],[16,3],[15,3],[2,3],[17,3],[18,3],[19,3],[20,3],[21,3],[22,3],[23,3],[24,3],[3,3],[25,3],[26,3],[4,3],[27,3],[31,3],[28,3],[29,3],[30,3],[32,3],[33,3],[34,3],[5,3],[35,3],[36,3],[37,3],[38,3],[6,3],[42,3],[39,3],[40,3],[41,3],[43,3],[7,3],[44,3],[49,3],[50,3],[45,3],[46,3],[47,3],[48,3],[8,3],[54,3],[51,3],[52,3],[53,3],[55,3],[9,3],[56,3],[57,3],[58,3],[60,3],[59,3],[61,3],[62,3],[10,3],[63,3],[64,3],[65,3],[11,3],[66,3],[67,3],[68,3],[69,3],[70,3],[1,3],[71,3],[72,3],[12,3],[76,3],[74,3],[79,3],[78,3],[73,3],[77,3],[75,3],[80,3],[133,238],[143,239],[132,238],[153,240],[124,241],[123,242],[152,215],[146,243],[151,244],[126,245],[140,246],[125,247],[149,248],[121,249],[120,215],[150,250],[122,251],[127,252],[128,3],[131,252],[118,3],[154,253],[144,254],[135,255],[136,256],[138,257],[134,258],[137,259],[147,215],[129,260],[130,261],[139,262],[119,263],[142,254],[141,252],[145,3],[148,264],[242,265],[239,266],[240,265],[243,267],[238,3],[219,268],[216,269],[214,270],[212,271],[211,3],[213,272],[217,3],[218,273],[251,274],[246,275],[237,276],[232,3],[514,277],[248,278],[515,279],[249,280],[507,281],[506,282],[250,283],[521,284],[494,285],[486,286],[493,287],[488,3],[489,3],[487,288],[490,289],[481,3],[482,3],[483,285],[485,290],[491,3],[492,291],[484,292],[499,293],[501,294],[502,295],[503,294],[504,296],[505,297],[579,298],[577,299],[572,300],[581,301],[573,302],[582,301],[574,303],[580,304],[578,58],[570,305],[571,306],[575,307],[576,3],[522,308],[498,309],[479,310],[474,311],[523,312],[496,313],[525,314],[524,3],[526,315],[478,3],[497,3],[527,316],[468,317],[480,318],[528,319],[495,320],[469,321],[107,322],[252,323]],"affectedFilesPendingEmit":[499,501,502,503,504,505,579,577,572,581,573,582,574,580,578,570,571,575,576,522,498,479,474,523,496,525,524,526,478,497,527,468,480,528,495,469,107,252],"version":"5.9.3"}
````

## File: vitest.config.ts
````typescript
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
````

## File: src/app/api/analyze/route.ts
````typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getUsage } from "@/lib/usage";
import { analyzeResume, AIServiceError } from "@/lib/ai";
import { analyzeSchema, firstZodError } from "@/lib/validators";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const parsed = analyzeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  const usage = await getUsage(user);
  if (!usage.canAnalyze) {
    return NextResponse.json(
      { error: "Você atingiu o limite de análises grátis deste mês. Faça upgrade para o plano PRO." },
      { status: 403 },
    );
  }

  const { jobTitle, resumeText, jobDescription } = parsed.data;

  try {
    const result = await analyzeResume(resumeText, jobTitle, jobDescription);
    const analysis = await prisma.analysis.create({
      data: {
        userId: user.id,
        jobTitle,
        resumeText,
        jobDescription,
        score: result.score,
        summary: result.summary,
        strengths: JSON.stringify(result.strengths),
        weaknesses: JSON.stringify(result.weaknesses),
        missingKeywords: JSON.stringify(result.missingKeywords),
        suggestions: JSON.stringify(result.suggestions),
      },
    });
    return NextResponse.json({ id: analysis.id }, { status: 201 });
  } catch (err) {
    if (err instanceof AIServiceError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    console.error("Erro ao processar análise:", err);
    return NextResponse.json(
      { error: "Erro interno ao salvar a análise. Tente novamente." },
      { status: 500 },
    );
  }
}
````

## File: src/app/api/auth/login/route.ts
````typescript
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { firstZodError, loginSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }
  const { email, password } = parsed.data;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !valid) {
      // Mensagem genérica: não revela se o e-mail existe
      return NextResponse.json({ error: "E-mail ou senha incorretos" }, { status: 401 });
    }

    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Erro ao autenticar:", err);
    return NextResponse.json(
      { error: "Erro interno ao autenticar. Tente novamente." },
      { status: 500 },
    );
  }
}
````

## File: src/app/api/auth/register/route.ts
````typescript
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { firstZodError, registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }
  const { name, email, password } = parsed.data;

  try {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: "Este e-mail já está cadastrado" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { name, email, passwordHash } });
    await createSession(user.id);

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Este e-mail já está cadastrado" }, { status: 409 });
    }
    console.error("Erro ao criar conta:", err);
    return NextResponse.json(
      { error: "Erro interno ao criar conta. Tente novamente." },
      { status: 500 },
    );
  }
}
````

## File: src/app/api/cover-letter/route.ts
````typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { generateCoverLetter, AIServiceError } from "@/lib/ai";
import { coverLetterSchema, firstZodError } from "@/lib/validators";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  if (user.plan !== "PRO") {
    return NextResponse.json(
      { error: "A carta de apresentação é exclusiva do plano PRO." },
      { status: 403 },
    );
  }

  const parsed = coverLetterSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  // Garante que a análise pertence ao usuário logado
  const analysis = await prisma.analysis.findFirst({
    where: { id: parsed.data.analysisId, userId: user.id },
  });
  if (!analysis) return NextResponse.json({ error: "Análise não encontrada" }, { status: 404 });

  try {
    const content = await generateCoverLetter({
      candidateName: user.name,
      jobTitle: analysis.jobTitle,
      resumeText: analysis.resumeText,
      jobDescription: analysis.jobDescription,
    });
    const letter = await prisma.coverLetter.create({
      data: { userId: user.id, analysisId: analysis.id, content },
    });
    return NextResponse.json({ content: letter.content }, { status: 201 });
  } catch (err) {
    if (err instanceof AIServiceError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    console.error("Erro ao gerar carta de apresentação:", err);
    return NextResponse.json(
      { error: "Erro interno ao gerar carta de apresentação. Tente novamente." },
      { status: 500 },
    );
  }
}
````

## File: src/app/api/plan/route.ts
````typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isPlanSimulationAllowed } from "@/lib/plans";
import { firstZodError, planSchema } from "@/lib/validators";

/**
 * SIMULAÇÃO de troca de plano.
 * Próxima etapa (roadmap): substituir por Stripe Checkout + webhook
 * que atualiza o plano somente após o pagamento confirmado.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  if (!isPlanSimulationAllowed()) {
    return NextResponse.json(
      { error: "Alteração simulada de plano desabilitada neste ambiente." },
      { status: 403 },
    );
  }

  const parsed = planSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  try {
    await prisma.user.update({ where: { id: user.id }, data: { plan: parsed.data.plan } });
    return NextResponse.json({ plan: parsed.data.plan });
  } catch (err) {
    console.error("Erro ao atualizar plano:", err);
    return NextResponse.json(
      { error: "Erro interno ao atualizar o plano. Tente novamente." },
      { status: 500 },
    );
  }
}
````

## File: src/app/page.tsx
````typescript
import Link from "next/link";
import { FREE_MONTHLY_LIMIT } from "@/lib/plans";

const features = [
  { title: "Score de compatibilidade", text: "Nota de 0 a 100 comparando seu currículo com a vaga." },
  { title: "Palavras-chave ausentes", text: "Descubra os termos que os filtros ATS procuram e você não usa." },
  { title: "Sugestões práticas", text: "Recomendações específicas de reescrita para cada vaga." },
  { title: "Carta de apresentação", text: "Gerada com IA a partir do seu currículo real (PRO)." },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      <section className="pt-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Seu currículo passa no <span className="text-brand-600">filtro ATS</span>?
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Cole seu currículo e a descrição da vaga. Em segundos, a IA mostra sua compatibilidade,
          o que está faltando e como melhorar.
        </p>
        <Link href="/register" className="btn-primary mt-8 px-6 py-3 text-base">
          Começar grátis
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {features.map((f) => (
          <div key={f.title} className="card">
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <h3 className="text-xl font-bold">Grátis</h3>
          <p className="mt-1 text-3xl font-extrabold">R$ 0</p>
          <ul className="mt-4 space-y-1 text-sm text-slate-600">
            <li>✓ {FREE_MONTHLY_LIMIT} análises por mês</li>
            <li>✓ Score e palavras-chave</li>
            <li className="text-slate-400">✗ Carta de apresentação</li>
          </ul>
        </div>
        <div className="card border-brand-500 ring-2 ring-brand-500">
          <h3 className="text-xl font-bold">PRO</h3>
          <p className="mt-1 text-3xl font-extrabold">
            R$ 19<span className="text-base font-normal text-slate-500">/mês</span>
          </p>
          <ul className="mt-4 space-y-1 text-sm text-slate-600">
            <li>✓ Análises ilimitadas</li>
            <li>✓ Score e palavras-chave</li>
            <li>✓ Carta de apresentação com IA</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
````

## File: src/components/AnalyzeForm.tsx
````typescript
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AnalyzeForm({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [jobTitle, setJobTitle] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobTitle, resumeText, jobDescription }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !data.id) throw new Error(data.error ?? "Erro ao analisar");
      router.push(`/dashboard/analysis/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <h2 className="text-lg font-semibold">Nova análise</h2>
      <div>
        <label htmlFor="jobTitle" className="label">Título da vaga</label>
        <input
          id="jobTitle"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          placeholder="Ex.: Desenvolvedor Full Stack Júnior"
          className="input"
          minLength={2}
          maxLength={120}
          required
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="resume" className="label">
            Seu currículo <span className="text-slate-400">(mín. 200 · {resumeText.length}/15000)</span>
          </label>
          <textarea
            id="resume"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Cole aqui o texto do seu currículo..."
            className="input h-64 resize-y"
            minLength={200}
            maxLength={15000}
            required
          />
        </div>
        <div>
          <label htmlFor="job" className="label">
            Descrição da vaga <span className="text-slate-400">(mín. 50 · {jobDescription.length}/8000)</span>
          </label>
          <textarea
            id="job"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Cole aqui a descrição completa da vaga..."
            className="input h-64 resize-y"
            minLength={50}
            maxLength={8000}
            required
          />
        </div>
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button type="submit" disabled={disabled || loading} className="btn-primary">
        {loading ? "Analisando com IA..." : "Analisar currículo"}
      </button>
    </form>
  );
}
````

## File: src/components/PlanCard.tsx
````typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Plan } from "@/lib/plans";

interface PlanCardProps {
  plan: Plan;
  used: number;
  limit: number | null;
}

export default function PlanCard({ plan, used, limit }: PlanCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isPro = plan === "PRO";

  async function changePlan(next: Plan) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: next }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(data?.error ?? "Não foi possível alterar o plano");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado ao alterar plano");
    } finally {
      setLoading(false);
    }
  }

  const percent = limit ? Math.min(100, (used / limit) * 100) : 0;

  return (
    <div className="card">
      <p className="text-sm text-slate-500">Seu plano</p>
      <p className="text-2xl font-bold">{isPro ? "PRO ⭐" : "Grátis"}</p>
      {limit !== null ? (
        <>
          <p className="mt-3 text-sm text-slate-600">
            {used} de {limit} análises usadas este mês
          </p>
          <div className="mt-2 h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-brand-500" style={{ width: `${percent}%` }} />
          </div>
        </>
      ) : (
        <p className="mt-3 text-sm text-slate-600">{used} análises este mês · ilimitado</p>
      )}
      {error && (
        <p className="mt-3 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={loading}
        onClick={() => changePlan(isPro ? "FREE" : "PRO")}
        className={`mt-4 w-full ${isPro ? "btn-secondary" : "btn-primary"}`}
      >
        {loading ? "..." : isPro ? "Voltar para o Grátis" : "Fazer upgrade para PRO"}
      </button>
      <p className="mt-2 text-xs text-slate-400">Pagamento simulado (Stripe no roadmap)</p>
    </div>
  );
}
````

## File: src/lib/ai.ts
````typescript
import { buildDemoCoverLetter, heuristicAnalysis } from "./heuristic";
import {
  ANALYSIS_SYSTEM_PROMPT,
  COVER_LETTER_SYSTEM_PROMPT,
  buildAnalysisUserPrompt,
  buildCoverLetterUserPrompt,
} from "./prompts";
import { aiAnalysisSchema, type AnalysisResult } from "./validators";

interface ChatMessage {
  role: "system" | "user";
  content: string;
}

const AI_REQUEST_TIMEOUT_MS = 25_000;

export class AIServiceError extends Error {
  readonly statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "AIServiceError";
    this.statusCode = statusCode;
  }
}

export const isDemoMode = (): boolean => !process.env.OPENAI_API_KEY;

export function stripMarkdownCodeFence(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i);
  return match ? match[1].trim() : trimmed;
}

async function chatCompletion(messages: ChatMessage[], jsonMode: boolean): Promise<string> {
  const baseUrl = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/+$/, "");

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages,
        temperature: jsonMode ? 0.2 : 0.7,
        ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(AI_REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
      throw new AIServiceError("O serviço de IA demorou para responder. Tente novamente.");
    }
    throw new AIServiceError("Falha de conexão com o serviço de IA. Tente novamente.");
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Erro na API de IA:", res.status, detail);
    throw new AIServiceError("Falha ao consultar o serviço de IA. Tente novamente.", res.status);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new AIServiceError("Resposta vazia do serviço de IA.");
  return content;
}

export async function analyzeResume(
  resumeText: string,
  jobTitle: string,
  jobDescription: string,
): Promise<AnalysisResult> {
  if (isDemoMode()) return heuristicAnalysis(resumeText, jobDescription);

  const raw = await chatCompletion(
    [
      { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
      { role: "user", content: buildAnalysisUserPrompt(jobTitle, jobDescription, resumeText) },
    ],
    true,
  );

  let json: unknown;
  try {
    json = JSON.parse(stripMarkdownCodeFence(raw));
  } catch {
    throw new AIServiceError("A IA retornou um formato inválido. Tente novamente.");
  }

  const parsed = aiAnalysisSchema.safeParse(json);
  if (!parsed.success) throw new AIServiceError("A IA retornou dados incompletos. Tente novamente.");
  return parsed.data;
}

export async function generateCoverLetter(params: {
  candidateName: string;
  jobTitle: string;
  resumeText: string;
  jobDescription: string;
}): Promise<string> {
  if (isDemoMode()) {
    return buildDemoCoverLetter(params.candidateName, params.jobTitle);
  }

  return chatCompletion(
    [
      { role: "system", content: COVER_LETTER_SYSTEM_PROMPT },
      { role: "user", content: buildCoverLetterUserPrompt(params) },
    ],
    false,
  );
}
````

## File: src/lib/auth.ts
````typescript
import { cookies } from "next/headers";
import { prisma } from "./db";
import type { Plan } from "./plans";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSessionToken, verifySessionToken } from "./session";

export type { Plan };

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  plan: Plan;
}

export async function createSession(userId: string): Promise<void> {
  const token = await signSessionToken(userId);
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export function destroySession(): void {
  cookies().delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const userId = await verifySessionToken(token);
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, plan: true },
  });
  if (!user) return null;

  return { ...user, plan: user.plan === "PRO" ? "PRO" : "FREE" };
}
````

## File: src/lib/session.ts
````typescript
// Funções de JWT compatíveis com o Edge Runtime (usadas também no middleware)
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < 32) {
      throw new Error("JWT_SECRET não configurado ou curto demais (mínimo 32 caracteres)");
    }
    return new TextEncoder().encode(secret);
  }
  return new TextEncoder().encode(secret || "dev-secret-nao-use-em-producao");
}

export async function signSessionToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
````

## File: src/lib/usage.ts
````typescript
import { prisma } from "./db";
import type { CurrentUser } from "./auth";
import { FREE_MONTHLY_LIMIT } from "./plans";

export { FREE_MONTHLY_LIMIT };

export interface UsageInfo {
  used: number;
  limit: number | null; // null = ilimitado
  remaining: number | null;
  canAnalyze: boolean;
}

export function startOfCurrentMonth(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function getUsage(user: CurrentUser): Promise<UsageInfo> {
  const used = await prisma.analysis.count({
    where: { userId: user.id, createdAt: { gte: startOfCurrentMonth() } },
  });

  if (user.plan === "PRO") {
    return { used, limit: null, remaining: null, canAnalyze: true };
  }

  const remaining = Math.max(0, FREE_MONTHLY_LIMIT - used);
  return { used, limit: FREE_MONTHLY_LIMIT, remaining, canAnalyze: remaining > 0 };
}
````

## File: .env.example
````
# Banco local (SQLite). Para produção, troque para PostgreSQL (veja README).
DATABASE_URL="file:./dev.db"

# Gere com: openssl rand -base64 32 (em produção exige no mínimo 32 caracteres)
JWT_SECRET="troque-por-uma-string-longa-e-aleatoria"

# Chave da OpenAI. Se ficar vazia, o app roda em MODO DEMO (análise heurística, sem IA).
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4o-mini"
# Opcional: qualquer API compatível com OpenAI (ex.: Groq, OpenRouter)
OPENAI_BASE_URL="https://api.openai.com/v1"

# Em produção, a troca simulada de plano (/api/plan) fica bloqueada a menos que seja "true"
ALLOW_PLAN_SIMULATION="true"
````

## File: package.json
````json
{
  "name": "curriculo-ia",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "prisma generate && next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "db:push": "prisma db push",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@prisma/client": "^5.22.0",
    "bcryptjs": "^2.4.3",
    "jose": "^5.9.6",
    "next": "^14.2.25",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/node": "^20.16.0",
    "@types/react": "^18.3.11",
    "@types/react-dom": "^18.3.1",
    "autoprefixer": "^10.4.20",
    "eslint": "^8.57.1",
    "eslint-config-next": "^14.2.25",
    "postcss": "^8.4.47",
    "prisma": "^5.22.0",
    "tailwindcss": "^3.4.14",
    "typescript": "^5.6.3",
    "vitest": "^2.1.8"
  }
}
````

## File: README.md
````markdown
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
````
