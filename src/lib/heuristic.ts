import type { AnalysisResult } from "./validators";

const STOPWORDS = new Set(
  "para como com sem uma umas uns que dos das nos nas pelo pela pelos pelas sobre entre será sera ser são sao está esta você voce nossa nosso nossos nossas seus suas sua seu mais muito também tambem experiência experiencia conhecimento conhecimentos vaga empresa time equipe trabalho trabalhar desejável desejavel requisitos atividades responsabilidades anos the and with for you our will have".split(
    " ",
  ),
);

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-zà-ú0-9#+.]{3,}/gi) ?? []).map((w) => w.replace(/\.$/, ""));
}

export function heuristicAnalysis(resumeText: string, jobDescription: string): AnalysisResult {
  const resumeWords = new Set(tokenize(resumeText));
  const freq = new Map<string, number>();
  for (const word of tokenize(jobDescription)) {
    if (STOPWORDS.has(word) || word.length < 3) continue;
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
