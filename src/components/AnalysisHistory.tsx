"use client";

import { useState } from "react";
import Link from "next/link";
import { FileSearch, Search } from "lucide-react";
import { formatRelativeDateBR } from "@/lib/date";
import EmptyState from "./EmptyState";
import ScoreGauge from "./ScoreGauge";

export interface HistoryItem {
  id: string;
  jobTitle: string;
  score: number;
  createdAt: string;
}

export default function AnalysisHistory({ items }: { items: HistoryItem[] }) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? items.filter((item) => item.jobTitle.toLowerCase().includes(normalized))
    : items;

  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-bold text-slate-900 dark:text-white">Histórico</h2>
        {items.length > 0 && (
          <span className="text-xs text-slate-500 dark:text-slate-400">{items.length} recentes</span>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={FileSearch}
          title="Nenhuma análise ainda"
          description="Preencha o formulário ao lado para avaliar seu currículo."
        />
      ) : (
        <>
          <div className="relative mb-3">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por vaga..."
              aria-label="Buscar análise no histórico por título da vaga"
              className="input h-10 pl-9 text-xs"
            />
          </div>

          {filtered.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
              Nenhuma análise encontrada para &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {filtered.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/dashboard/analysis/${a.id}`}
                    className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:hover:bg-slate-800/70"
                  >
                    <ScoreGauge score={a.score} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {a.jobTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatRelativeDateBR(a.createdAt)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
