"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, ClipboardPaste, Eraser, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";

const STEPS = [
  "Lendo currículo",
  "Comparando com a vaga",
  "Gerando sugestões",
];

function getCounterStyle(length: number, min: number, max: number) {
  if (length >= max * 0.9) {
    return {
      cls: "text-warning-700 dark:text-warning-500",
      status: "perto do limite",
    };
  }
  if (length >= min) {
    return {
      cls: "text-success-700 dark:text-success-500",
      status: "ok",
    };
  }
  return {
    cls: "text-slate-500 dark:text-slate-400",
    status: `mín. ${min}`,
  };
}

export default function AnalyzeForm({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [jobTitle, setJobTitle] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading) {
      setStepIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1100);
    return () => clearInterval(timer);
  }, [loading]);

  async function pasteInto(setter: (value: string) => void, label: string, max: number) {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.error("A área de transferência está vazia.");
        return;
      }
      setter(text.slice(0, max));
      toast.success(`${label} colado da área de transferência.`);
    } catch {
      toast.error("Não foi possível acessar a área de transferência. Use Ctrl+V.");
    }
  }

  function handleClear() {
    setJobTitle("");
    setResumeText("");
    setJobDescription("");
    setError(null);
  }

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
      toast.success("Análise concluída!");
      router.push(`/dashboard/analysis/${data.id}`);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro inesperado";
      setError(msg);
      toast.error(msg);
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="card space-y-6 py-10" aria-live="polite" aria-busy="true">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Analisando sua candidatura</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Isso leva apenas alguns segundos. Não feche esta página.
          </p>
        </div>

        <ol className="mx-auto max-w-sm space-y-3">
          {STEPS.map((label, idx) => {
            const done = idx < stepIndex;
            const current = idx === stepIndex;
            return (
              <li
                key={label}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition",
                  current
                    ? "border-brand-300 bg-brand-50/70 font-semibold text-brand-800 dark:border-brand-700 dark:bg-brand-950/60 dark:text-brand-200"
                    : done
                      ? "border-success-200 bg-success-50/60 text-success-700 dark:border-success-700/40 dark:bg-success-500/10 dark:text-success-100"
                      : "border-slate-200 text-slate-400 dark:border-slate-800 dark:text-slate-500",
                )}
              >
                {done ? (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : current ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-current" aria-hidden="true" />
                )}
                <span>{label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const resumeMeta = getCounterStyle(resumeText.length, 200, 15000);
  const jobMeta = getCounterStyle(jobDescription.length, 50, 8000);

  return (
    <form onSubmit={handleSubmit} className="card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Nova análise ATS</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compare seu currículo com os requisitos da vaga.
          </p>
        </div>
        {(jobTitle || resumeText || jobDescription) && (
          <button type="button" onClick={handleClear} className="btn-ghost btn-sm">
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Limpar
          </button>
        )}
      </div>

      <div>
        <label htmlFor="jobTitle" className="label">
          Título da vaga
        </label>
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
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="resume" className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Seu currículo
            </label>
            <button
              type="button"
              onClick={() => pasteInto(setResumeText, "Currículo", 15000)}
              className="btn-ghost btn-sm px-2 py-1 text-xs"
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              Colar
            </button>
          </div>
          <textarea
            id="resume"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Cole aqui o texto completo do seu currículo..."
            className="input h-64 resize-y"
            minLength={200}
            maxLength={15000}
            required
          />
          <p className={cn("mt-1.5 text-xs font-medium", resumeMeta.cls)}>
            {resumeText.length}/15.000 caracteres ({resumeMeta.status})
          </p>
        </div>

        <div className="min-w-0">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="job" className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Descrição da vaga
            </label>
            <button
              type="button"
              onClick={() => pasteInto(setJobDescription, "Descrição da vaga", 8000)}
              className="btn-ghost btn-sm px-2 py-1 text-xs"
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              Colar
            </button>
          </div>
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
          <p className={cn("mt-1.5 text-xs font-medium", jobMeta.cls)}>
            {jobDescription.length}/8.000 caracteres ({jobMeta.status})
          </p>
        </div>
      </div>

      {error && (
        <p className="text-sm text-danger-600 dark:text-danger-500" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="submit" disabled={disabled || loading} className="btn-primary btn-lg w-full sm:w-auto">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Analisar currículo
        </button>
      </div>
    </form>
  );
}
