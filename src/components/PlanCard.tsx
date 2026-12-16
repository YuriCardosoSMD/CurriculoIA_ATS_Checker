"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import type { Plan } from "@/lib/plans";

interface PlanCardProps {
  plan: Plan;
  used: number;
  limit: number | null;
}

const PRO_BENEFITS = [
  "Análises ilimitadas por mês",
  "Carta de apresentação gerada por IA",
  "Exportação em texto e impressão PDF",
];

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
      toast.success(next === "PRO" ? "Plano alterado para PRO!" : "Plano alterado para Grátis.");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro inesperado ao alterar plano";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  const percent = limit ? Math.min(100, (used / limit) * 100) : 0;
  const isAtLimit = limit !== null && used >= limit;
  const isNearLimit = limit !== null && !isAtLimit && used >= Math.max(1, limit - 1);

  const barColor = isAtLimit
    ? "bg-danger-600 dark:bg-danger-500"
    : isNearLimit
      ? "bg-warning-500"
      : "bg-brand-600 dark:bg-brand-500";

  const statusText = isAtLimit
    ? "Limite mensal atingido"
    : isNearLimit
      ? "Última análise gratuita disponível"
      : "Cota mensal disponível";

  return (
    <div id="plano" className={cn("card", isPro && "border-brand-300 dark:border-brand-700")}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Seu plano
        </p>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-semibold",
            isPro
              ? "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
          )}
        >
          {isPro ? "PRO" : "Grátis"}
        </span>
      </div>

      {limit !== null ? (
        <div className="mt-3">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {used} de {limit} análises este mês
            </span>
          </div>
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={used}
            aria-valuemin={0}
            aria-valuemax={limit}
            aria-label="Uso mensal de análises"
          >
            <div className={cn("h-full rounded-full transition-all", barColor)} style={{ width: `${percent}%` }} />
          </div>
          <p
            className={cn(
              "mt-1.5 text-xs font-medium",
              isAtLimit
                ? "text-danger-600 dark:text-danger-500"
                : isNearLimit
                  ? "text-warning-700 dark:text-warning-500"
                  : "text-slate-500 dark:text-slate-400",
            )}
          >
            {statusText}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          {used} análises realizadas este mês · uso ilimitado
        </p>
      )}

      {!isPro && (
        <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
          {PRO_BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 shrink-0 text-success-600 dark:text-success-500" aria-hidden="true" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="mt-3 text-xs text-danger-600 dark:text-danger-500" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={() => changePlan(isPro ? "FREE" : "PRO")}
        className={cn("mt-4 w-full", isPro ? "btn-secondary" : "btn-primary")}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          !isPro && <Sparkles className="h-4 w-4" aria-hidden="true" />
        )}
        {loading ? "Atualizando..." : isPro ? "Voltar para o Grátis" : "Fazer upgrade para PRO"}
      </button>
      <p className="mt-2 text-center text-xs text-slate-400 dark:text-slate-500">
        Simulação de plano para demonstração
      </p>
    </div>
  );
}
