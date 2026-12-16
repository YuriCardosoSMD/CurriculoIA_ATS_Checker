"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, Loader2, Lock, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface Props {
  analysisId: string;
  isPro: boolean;
  initialContent: string | null;
}

const PREVIEW_PLACEHOLDER = `Prezados recrutadores,

Tenho acompanhado o crescimento da equipe de engenharia e gostaria de apresentar minha candidatura à vaga. Nos últimos anos, atuei no desenvolvimento de aplicações web escaláveis com foco em qualidade, testes automatizados e entregas contínuas.

Acredito que minha experiência prática se alinha diretamente aos desafios descritos na vaga e ficarei feliz em conversar sobre como posso contribuir.`;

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
      toast.success("Carta de apresentação gerada!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro inesperado";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    toast.success("Carta copiada para a área de transferência!");
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadTxt() {
    if (!content) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `carta-apresentacao-${analysisId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Arquivo .txt baixado!");
  }

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Carta de apresentação</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Personalizada com base nas experiências reais do seu currículo e nos requisitos da vaga.
          </p>
        </div>
        {!isPro && (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Exclusivo PRO
          </span>
        )}
      </div>

      {!isPro ? (
        <div className="relative mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
          <p
            aria-hidden="true"
            className="pointer-events-none select-none whitespace-pre-line text-sm leading-relaxed text-slate-600 blur-sm dark:text-slate-400"
          >
            {PREVIEW_PLACEHOLDER}
          </p>
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/75 p-4 text-center backdrop-blur-[2px] dark:bg-slate-950/75">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Recurso disponível no plano PRO
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-600 dark:text-slate-400">
              Gere cartas sob medida para cada vaga em segundos.
            </p>
            <Link href="/dashboard#plano" className="btn-primary btn-sm mt-3">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Desbloquear com PRO
            </Link>
          </div>
        </div>
      ) : (
        <>
          {content && (
            <article className="mt-4 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-5 font-sans text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {content}
            </article>
          )}

          {error && (
            <p className="mt-3 text-sm text-danger-600 dark:text-danger-500" role="alert">
              {error}
            </p>
          )}

          <div className="no-print mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={generate} disabled={loading} className="btn-primary">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : content ? (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {loading ? "Gerando..." : content ? "Gerar novamente" : "Gerar carta com IA"}
            </button>

            {content && (
              <>
                <button type="button" onClick={copy} className="btn-secondary">
                  {copied ? <Check className="h-4 w-4 text-success-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  {copied ? "Copiado!" : "Copiar"}
                </button>
                <button type="button" onClick={downloadTxt} className="btn-secondary">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Baixar .txt
                </button>
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}
