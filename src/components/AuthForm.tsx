"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, FileSearch, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";

interface AuthFormProps {
  mode: "login" | "register";
}

function getPasswordStrength(password: string) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return { level: 1, label: "Fraca", bar: "bg-danger-500", text: "text-danger-600 dark:text-danger-500" };
  }
  if (score === 2) {
    return { level: 2, label: "Média", bar: "bg-warning-500", text: "text-warning-700 dark:text-warning-500" };
  }
  return { level: 3, label: "Forte", bar: "bg-success-500", text: "text-success-700 dark:text-success-500" };
}

const BENEFITS = [
  "Score de compatibilidade ATS de 0 a 100 em segundos",
  "Lista de palavras-chave ausentes para otimizar seu currículo",
  "Histórico completo das suas candidaturas",
  "Modo demo gratuito mesmo sem chave da OpenAI",
];

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const isRegister = mode === "register";
  const strength = isRegister ? getPasswordStrength(password) : null;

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
      toast.success(isRegister ? "Conta criada com sucesso!" : "Login realizado com sucesso!");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro inesperado";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-4 grid max-w-4xl items-stretch gap-6 lg:mt-10 lg:grid-cols-2">
      <div className="card flex flex-col justify-center">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isRegister ? "Criar sua conta" : "Entrar na sua conta"}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isRegister
              ? "Comece com 3 análises gratuitas por mês."
              : "Acesse seu painel e histórico de análises."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="name" className="label">
                Nome completo
              </label>
              <input
                id="name"
                name="name"
                required
                placeholder="Ex.: Ana Silva"
                className="input"
                autoComplete="name"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="label">
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="voce@exemplo.com"
              className="input"
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Senha
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={isRegister ? 8 : undefined}
                placeholder={isRegister ? "Mínimo 8 caracteres" : "Sua senha"}
                className="input pr-11"
                autoComplete={isRegister ? "new-password" : "current-password"}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {strength && (
              <div className="mt-2 space-y-1">
                <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={cn(
                        "h-1.5 rounded-full transition-colors",
                        step <= strength.level ? strength.bar : "bg-slate-200 dark:bg-slate-800",
                      )}
                    />
                  ))}
                </div>
                <p className={cn("text-xs font-medium", strength.text)}>
                  Força da senha: {strength.label}
                </p>
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-danger-600 dark:text-danger-500" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary btn-lg w-full">
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {loading ? "Aguarde..." : isRegister ? "Criar conta" : "Entrar"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
          {isRegister ? "Já tem conta? " : "Ainda não tem conta? "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            {isRegister ? "Entrar" : "Criar conta"}
          </Link>
        </p>
      </div>

      {/* Painel lateral de benefícios */}
      <aside className="card hidden flex-col justify-between bg-gradient-to-br from-brand-600 to-brand-900 text-white dark:from-brand-700 dark:to-brand-950 lg:flex">
        <div>
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <FileSearch className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-2xl font-bold leading-snug">
            Prepare seu currículo para passar pela triagem automática.
          </h2>
          <p className="mt-2 text-sm text-brand-100">
            Diagnóstico técnico direto ao ponto para cada vaga que você se candidatar.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success-500" aria-hidden="true" />
                <span className="text-brand-50">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-8 flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-xs text-brand-100">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Autenticação via cookie httpOnly e dados isolados por conta.</span>
          <Sparkles className="ml-auto h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
        </div>
      </aside>
    </div>
  );
}
