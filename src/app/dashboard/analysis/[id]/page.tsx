import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, Calendar, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDateBR } from "@/lib/date";
import { parseStringArray } from "@/lib/json";
import CoverLetterSection from "@/components/CoverLetterSection";
import MissingKeywordsCard from "@/components/MissingKeywordsCard";
import PrintButton from "@/components/PrintButton";
import ScoreGauge from "@/components/ScoreGauge";

export const dynamic = "force-dynamic";

export default async function AnalysisPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const analysis = await prisma.analysis.findFirst({
    where: { id: params.id, userId: user.id },
    include: { coverLetters: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!analysis) notFound();

  const missingKeywords = parseStringArray(analysis.missingKeywords);
  const strengths = parseStringArray(analysis.strengths);
  const weaknesses = parseStringArray(analysis.weaknesses);
  const suggestions = parseStringArray(analysis.suggestions);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar ao painel
        </Link>
        <PrintButton />
      </div>

      {/* Header */}
      <section className="card flex flex-col items-center gap-6 sm:flex-row">
        <ScoreGauge score={analysis.score} size="lg" />
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 sm:justify-start">
            <span>Compatibilidade ATS</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDateBR(analysis.createdAt)}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{analysis.jobTitle}</h1>
          <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-300">{analysis.summary}</p>
        </div>
      </section>

      <MissingKeywordsCard keywords={missingKeywords} />

      <div className="grid gap-6 md:grid-cols-2">
        {strengths.length > 0 && (
          <section className="card">
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success-600 dark:text-success-500" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pontos fortes</h2>
            </div>
            <ul className="space-y-2">
              {strengths.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 rounded-xl border border-success-100 bg-success-50/70 px-3.5 py-2.5 text-sm text-slate-800 dark:border-success-500/20 dark:bg-success-500/10 dark:text-slate-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-600 dark:text-success-500" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {weaknesses.length > 0 && (
          <section className="card">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning-600 dark:text-warning-500" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pontos fracos e lacunas</h2>
            </div>
            <ul className="space-y-2">
              {weaknesses.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 rounded-xl border border-warning-100 bg-warning-50/70 px-3.5 py-2.5 text-sm text-slate-800 dark:border-warning-500/20 dark:bg-warning-500/10 dark:text-slate-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-600 dark:text-warning-500" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {suggestions.length > 0 && (
        <section className="card">
          <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Sugestões de melhoria</h2>
          <ol className="space-y-2.5">
            {suggestions.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <CoverLetterSection
        analysisId={analysis.id}
        isPro={user.plan === "PRO"}
        initialContent={analysis.coverLetters[0]?.content ?? null}
      />
    </div>
  );
}
