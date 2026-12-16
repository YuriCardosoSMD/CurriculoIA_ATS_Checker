import { describe, expect, it } from "vitest";
import { buildDemoCoverLetter, heuristicAnalysis, tokenize } from "./heuristic";

describe("tokenize", () => {
  it("normaliza para minúsculas e preserva tecnologias como c++, node.js e c#", () => {
    const tokens = tokenize("Experiência com TypeScript, Node.js, C++ e C#.");
    expect(tokens).toContain("typescript");
    expect(tokens).toContain("node.js");
    expect(tokens).toContain("c++");
    expect(tokens).toContain("c#");
  });
});

describe("heuristicAnalysis", () => {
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
