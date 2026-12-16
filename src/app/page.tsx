import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  KeyRound,
  Sparkles,
  Target,
} from "lucide-react";
import ScoreGauge from "@/components/ScoreGauge";
import { FREE_MONTHLY_LIMIT } from "@/lib/plans";

const STEPS = [
  {
    number: "01",
    title: "Cole currículo e vaga",
    description: "Insira o texto do seu currículo e a descrição completa da oportunidade desejada.",
  },
  {
    number: "02",
    title: "Diagnóstico ATS instantâneo",
    description: "A IA compara competências, identifica lacunas e calcula seu score de compatibilidade.",
  },
  {
    number: "03",
    title: "Otimize e candidate-se",
    description: "Aplique as sugestões de reescrita e gere uma carta de apresentação personalizada.",
  },
];

const FEATURES = [
  {
    icon: Target,
    title: "Score de compatibilidade",
    text: "Nota objetiva de 0 a 100 comparando suas experiências reais com os requisitos da vaga.",
  },
  {
    icon: KeyRound,
    title: "Palavras-chave ausentes",
    text: "Descubra os termos técnicos que sistemas ATS procuram e que ficaram fora do currículo.",
  },
  {
    icon: Sparkles,
    title: "Sugestões práticas",
    text: "Recomendações diretas de reescrita para destacar impacto, métricas e resultados.",
  },
  {
    icon: FileText,
    title: "Carta de apresentação",
    text: "Texto sob medida conectando sua trajetória aos desafios da vaga (exclusivo PRO).",
  },
];

const FAQS = [
  {
    q: "O que é um filtro ATS e por que isso importa?",
    a: "ATS (Applicant Tracking System) são sistemas usados por empresas para triar currículos automaticamente por palavras-chave e aderência antes da revisão humana. Ajustar os termos certos aumenta suas chances de avançar para entrevista.",
  },
  {
    q: "Como meus dados são tratados?",
    a: "Suas análises ficam vinculadas apenas à sua conta autenticada por cookie httpOnly. Nenhuma informação é exibida publicamente ou compartilhada com outros usuários.",
  },
  {
    q: "Posso testar sem configurar chave da OpenAI?",
    a: "Sim. Quando nenhuma OPENAI_API_KEY está configurada no servidor, o CurrículoIA ativa o modo demo heurístico para você avaliar todo o fluxo gratuitamente.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-20 pb-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white px-6 py-12 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-10 lg:py-16">
        <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-70 dark:opacity-30" aria-hidden="true" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Otimização ATS com Inteligência Artificial
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Seu currículo passa no <span className="text-brand-600 dark:text-brand-400">filtro ATS</span>?
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Compare seu currículo com qualquer descrição de vaga em segundos. Descubra seu score de
              aderência, palavras-chave ausentes e melhorias objetivas antes de enviar sua candidatura.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn-primary btn-lg">
                Começar grátis
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a href="#exemplo" className="btn-secondary btn-lg">
                Ver exemplo
              </a>
            </div>
          </div>

          {/* Mock visual de resultado */}
          <div id="exemplo" className="card border-slate-200 bg-slate-50/90 backdrop-blur dark:border-slate-700 dark:bg-slate-950/90">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Prévia do diagnóstico
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Pessoa Desenvolvedora Full Stack
                </p>
              </div>
              <span className="rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-semibold text-success-700 dark:bg-success-500/15 dark:text-success-100">
                Compatível
              </span>
            </div>

            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
              <ScoreGauge score={84} size="md" />
              <div className="space-y-2 text-sm">
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  Forte aderência em TypeScript, React e APIs REST.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Adicione experiência mensurável com observabilidade e containers para elevar o score.
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Palavras-chave ausentes sugeridas
              </p>
              <div className="flex flex-wrap gap-2">
                {["Docker", "Kubernetes", "OpenTelemetry", "CI/CD"].map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full border border-danger-100 bg-danger-50 px-2.5 py-1 text-xs font-medium text-danger-700 dark:border-danger-500/30 dark:bg-danger-500/15 dark:text-danger-100"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Como funciona</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Do texto bruto ao plano de ação em três etapas simples.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="card">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 font-display text-sm font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                {step.number}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Tudo que você precisa para ajustar seu currículo
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="card flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{feature.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Planos */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Planos transparentes</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Comece gratuitamente e desbloqueie análises ilimitadas quando precisar.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Grátis</h3>
              <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">R$ 0</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success-600 dark:text-success-500" aria-hidden="true" />
                  {FREE_MONTHLY_LIMIT} análises por mês
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success-600 dark:text-success-500" aria-hidden="true" />
                  Score ATS e palavras-chave ausentes
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success-600 dark:text-success-500" aria-hidden="true" />
                  Histórico de análises
                </li>
              </ul>
            </div>
            <Link href="/register" className="btn-secondary mt-6 w-full">
              Criar conta grátis
            </Link>
          </div>

          <div className="card relative flex flex-col justify-between border-brand-500 ring-2 ring-brand-500 dark:border-brand-400 dark:ring-brand-400">
            <span className="absolute -top-3 right-6 rounded-full bg-brand-600 px-3 py-0.5 text-xs font-semibold text-white">
              Mais popular
            </span>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">PRO</h3>
              <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                R$ 19<span className="text-base font-normal text-slate-500 dark:text-slate-400">/mês</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success-600 dark:text-success-500" aria-hidden="true" />
                  Análises ilimitadas
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success-600 dark:text-success-500" aria-hidden="true" />
                  Score ATS, lacunas e sugestões detalhadas
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success-600 dark:text-success-500" aria-hidden="true" />
                  Carta de apresentação personalizada com IA
                </li>
              </ul>
            </div>
            <Link href="/register" className="btn-primary mt-6 w-full">
              Começar com o PRO
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Perguntas frequentes</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item) => (
            <details key={item.q} className="card group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 focus-visible:outline-none dark:text-white">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Rodapé */}
      <footer className="border-t border-slate-200 pt-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <p>CurrículoIA — Análise de compatibilidade ATS e geração de cartas de apresentação com IA.</p>
      </footer>
    </div>
  );
}
