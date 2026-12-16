"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="card mx-auto mt-10 max-w-md text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-danger-50 text-danger-600 dark:bg-danger-500/15 dark:text-danger-500">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">Erro ao carregar o painel</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Ocorreu uma falha ao buscar suas análises. Tente novamente em instantes.
      </p>
      <div className="mt-5 flex justify-center gap-2">
        <button type="button" onClick={reset} className="btn-primary">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Tentar novamente
        </button>
        <Link href="/" className="btn-secondary">
          Início
        </Link>
      </div>
    </div>
  );
}
