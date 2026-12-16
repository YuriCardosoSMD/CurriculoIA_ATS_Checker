import type { AnalysisResult } from "./validators";

const SHORT_TECH_ALLOWLIST = new Set(["go", "r", "ux", "ui", "ai", "ml", "qa", "c#", "ci", "cd"]);

const STOPWORDS = new Set(
  "para como com sem uma umas uns que dos das nos nas pelo pela pelos pelas sobre entre sera ser sao esta voce nossa nosso nossos nossas seus suas sua seu mais muito tambem experiencia conhecimento conhecimentos vaga empresa time equipe trabalho trabalhar desejavel requisitos atividades responsabilidades anos the and with for you our will have".split(
    " ",
  ),
);

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function tokenize(text: string): string[] {
  const normalized = normalizeText(text);
  const matches = normalized.match(/[a-z0-9#+.]+/g) ?? [];
  return matches
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter((w) => w.length >= 3 || SHORT_TECH_ALLOWLIST.has(w));
}

export function heuristicAnalysis(resumeText: string, jobDescription: string): AnalysisResult {
  const resumeWords = new Set(tokenize(resumeText));
  const freq = new Map<string, number>();
  for (const word of tokenize(jobDescription)) {
    if (STOPWORDS.has(word)) continue;
    freq.set(word, (freq.get(word) ?? 0) + 1);
  }

  const keywords = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);

  const found = keywords.filter((k) => resumeWords.has(k));
  const missing = keywords.filter((k) => !resumeWords.has(k));
  const score = keywords.length ? Math.round((found.length / keywords.length) * 100) : 0;

  return {
    score,
    summary: `[MODO DEMO] Seu currículo contém ${found.length} de ${keywords.length} termos relevantes da vaga. Configure OPENAI_API_KEY para uma análise completa com IA.`,
    strengths: found.slice(0, 5).map((k) => `Menciona "${k}", termo presente na vaga`),
    weaknesses: missing.slice(0, 3).map((k) => `Não menciona "${k}"`),
    missingKeywords: missing.slice(0, 10),
    suggestions: [
      "Inclua as palavras-chave ausentes onde houver experiência real com elas.",
      "Use verbos de ação e resultados mensuráveis (ex.: 'reduzi o tempo de resposta em 30%').",
      "Evite tabelas e colunas: muitos ATS não leem esse tipo de formatação.",
    ],
  };
}

export function buildDemoCoverLetter(candidateName: string, jobTitle: string): string {
  return `Prezados(as),

Meu nome é ${candidateName} e gostaria de me candidatar à vaga de ${jobTitle}.

[MODO DEMO] Configure a variável OPENAI_API_KEY para gerar uma carta de apresentação personalizada com IA, baseada no seu currículo e na descrição da vaga.

Atenciosamente,
${candidateName}`;
}
