"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";

export default function MissingKeywordsCard({ keywords }: { keywords: string[] }) {
  if (keywords.length === 0) return null;

  async function copyOne(keyword: string) {
    await navigator.clipboard.writeText(keyword);
    toast.success(`"${keyword}" copiada!`);
  }

  async function copyAll() {
    await navigator.clipboard.writeText(keywords.join(", "));
    toast.success("Todas as palavras-chave foram copiadas!");
  }

  return (
    <section className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Palavras-chave ausentes</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Clique em qualquer termo para copiar individualmente.
          </p>
        </div>
        <button type="button" onClick={copyAll} className="btn-secondary btn-sm no-print">
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          Copiar todas
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {keywords.map((keyword) => (
          <button
            key={keyword}
            type="button"
            onClick={() => copyOne(keyword)}
            title={`Copiar "${keyword}"`}
            className="inline-flex items-center gap-1.5 rounded-full border border-danger-100 bg-danger-50 px-3 py-1 text-sm font-medium text-danger-700 transition hover:bg-danger-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-danger-500/30 dark:bg-danger-500/15 dark:text-danger-100 dark:hover:bg-danger-500/25"
          >
            <span>{keyword}</span>
            <Copy className="no-print h-3 w-3 opacity-60" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
