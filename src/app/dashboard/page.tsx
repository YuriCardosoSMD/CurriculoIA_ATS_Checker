import { redirect } from "next/navigation";
import { Award, BarChart3, FileCheck2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getUsage } from "@/lib/usage";
import { isDemoMode } from "@/lib/ai";
import AnalysisHistory from "@/components/AnalysisHistory";
import AnalyzeForm from "@/components/AnalyzeForm";
import PlanCard from "@/components/PlanCard";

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

  const totalCount = analyses.length;
  const avgScore =
    totalCount > 0 ? Math.round(analyses.reduce((acc, a) => acc + a.score, 0) / totalCount) : null;
  const bestScore = totalCount > 0 ? Math.max(...analyses.map((a) => a.score)) : null;

  const historyItems = analyses.map((a) => ({
    id: a.id,
    jobTitle: a.jobTitle,
    score: a.score,
    createdAt: a.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Olá, {user.name.split(" ")[0]}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Analise seu currículo para uma vaga específica e acompanhe sua evolução.
        </p>
      </div>

      {/* Cards de métricas */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
            <FileCheck2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Análises no mês</p>
            <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {usage.used}
              {usage.limit !== null && (
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  /{usage.limit}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Score médio</p>
            <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {avgScore !== null ? avgScore : "—"}
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Melhor score</p>
            <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {bestScore !== null ? bestScore : "—"}
            </p>
          </div>
        </div>
      </div>

      {isDemoMode() && (
        <div className="rounded-xl border border-warning-500/40 bg-warning-50 p-3.5 text-sm text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-100">
          <strong>Modo demo:</strong> nenhuma OPENAI_API_KEY configurada. A análise usa uma heurística
          simples de palavras-chave.
        </div>
      )}

      {!usage.canAnalyze && (
        <div className="rounded-xl border border-danger-500/40 bg-danger-50 p-3.5 text-sm text-danger-700 dark:border-danger-500/30 dark:bg-danger-500/10 dark:text-danger-100">
          Você usou todas as análises grátis deste mês. Faça upgrade para continuar.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <AnalyzeForm disabled={!usage.canAnalyze} />
        </div>

        <div className="min-w-0 space-y-6">
          <PlanCard plan={user.plan} used={usage.used} limit={usage.limit} />
          <AnalysisHistory items={historyItems} />
        </div>
      </div>
    </div>
  );
}
