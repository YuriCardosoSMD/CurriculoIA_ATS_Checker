import { describe, expect, it } from "vitest";
import { buildDemoCoverLetter, heuristicAnalysis, normalizeText, tokenize } from "./heuristic";

describe("normalizeText", () => {
  it("remove diacríticos e converte para minúsculas", () => {
    expect(normalizeText("Experiência em Microsserviços e Automação")).toBe(
      "experiencia em microsservicos e automacao",
    );
  });
});

describe("tokenize", () => {
  it("normaliza para minúsculas e preserva tecnologias como c++, node.js e c#", () => {
    const tokens = tokenize("Experiência com TypeScript, Node.js, C++ e C#.");
    expect(tokens).toContain("typescript");
    expect(tokens).toContain("node.js");
    expect(tokens).toContain("c++");
    expect(tokens).toContain("c#");
  });

  it("aceita tokens curtos da allowlist (go, r, ux, ui, ai, ml, qa, ci, cd)", () => {
    const tokens = tokenize("Atuação com Go, R, UX, UI, AI, ML, QA, CI e CD; além de de/em.");
    expect(tokens).toEqual(expect.arrayContaining(["go", "r", "ux", "ui", "ai", "ml", "qa", "ci", "cd"]));
    expect(tokens).not.toContain("de");
    expect(tokens).not.toContain("em");
  });
});

describe("heuristicAnalysis", () => {
  it("compara termos ignorando acentuação entre currículo e vaga", () => {
    const job = "microsservicos automacao observabilidade";
    const resume = "Experiência com Microsserviços, Automação e Observabilidade.";

    const result = heuristicAnalysis(resume, job);
    expect(result.score).toBe(100);
    expect(result.missingKeywords).toEqual([]);
  });

  it("calcula compatibilidade parcial e limita missingKeywords a 10 itens", () => {
    const job =
      "typescript react nextjs prisma postgresql docker kubernetes aws redis graphql kafka elasticsearch terraform";
    const resume = "Desenvolvedor com experiência em TypeScript e React.";

    const result = heuristicAnalysis(resume, job);

    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThan(100);
    expect(result.summary).toContain("[MODO DEMO]");
    expect(result.missingKeywords.length).toBeLessThanOrEqual(10);
    expect(result.strengths.some((s) => s.includes("typescript"))).toBe(true);
  });

  it("retorna score 100 quando todos os termos relevantes estão no currículo", () => {
    const job = "typescript prisma";
    const resume = "Experiência sólida com TypeScript e Prisma.";

    const result = heuristicAnalysis(resume, job);
    expect(result.score).toBe(100);
    expect(result.missingKeywords).toEqual([]);
  });

  it("retorna score 0 quando não há termos relevantes na vaga", () => {
    const result = heuristicAnalysis("Currículo qualquer", "para com sem");
    expect(result.score).toBe(0);
  });
});

describe("buildDemoCoverLetter", () => {
  it("inclui nome do candidato, vaga e aviso de modo demo", () => {
    const letter = buildDemoCoverLetter("Ana Souza", "Engenheira de Software");
    expect(letter).toContain("Ana Souza");
    expect(letter).toContain("Engenheira de Software");
    expect(letter).toContain("[MODO DEMO]");
  });
});
