import { afterEach, describe, expect, it, vi } from "vitest";
import { AIServiceError, analyzeResume, generateCoverLetter, stripMarkdownCodeFence } from "./ai";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
  vi.restoreAllMocks();
});

describe("stripMarkdownCodeFence", () => {
  it("remove cercas ```json e ``` mantendo JSON puro", () => {
    const wrapped = '```json\n{"score": 80}\n```';
    expect(stripMarkdownCodeFence(wrapped)).toBe('{"score": 80}');
  });

  it("retorna texto sem cercas inalterado", () => {
    expect(stripMarkdownCodeFence('  {"score": 90}  ')).toBe('{"score": 90}');
  });
});

describe("analyzeResume", () => {
  it("usa modo demo quando OPENAI_API_KEY não está definida", async () => {
    delete process.env.OPENAI_API_KEY;
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const result = await analyzeResume(
      "Desenvolvedor TypeScript e React",
      "Dev Frontend",
      "Buscamos pessoa com TypeScript, React e Tailwind",
    );

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.summary).toContain("[MODO DEMO]");
  });

  it("valida JSON retornado pela IA mesmo dentro de bloco markdown", async () => {
    process.env.OPENAI_API_KEY = "sk-test-key";
    process.env.OPENAI_BASE_URL = "https://api.example.com/v1/";

    const mockFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  '```json\n{"score": 88, "summary": "Boa aderência", "strengths": ["TypeScript"], "weaknesses": [], "missingKeywords": ["Docker"], "suggestions": ["Detalhar métricas"]}\n```',
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const result = await analyzeResume("Currículo", "Dev", "Descrição");

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0]?.[0]).toBe("https://api.example.com/v1/chat/completions");
    expect(result.score).toBe(88);
    expect(result.missingKeywords).toEqual(["Docker"]);
  });

  it("lança AIServiceError quando a IA retorna JSON inválido", async () => {
    process.env.OPENAI_API_KEY = "sk-test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: "não é json" } }] }), {
        status: 200,
      }),
    );

    await expect(analyzeResume("Currículo", "Dev", "Descrição")).rejects.toThrow(AIServiceError);
  });

  it("lança AIServiceError quando a API externa retorna HTTP 500", async () => {
    process.env.OPENAI_API_KEY = "sk-test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("Upstream error", { status: 500 }));

    await expect(analyzeResume("Currículo", "Dev", "Descrição")).rejects.toThrow(AIServiceError);
  });
});

describe("generateCoverLetter", () => {
  it("retorna carta de demonstração sem chave de API", async () => {
    delete process.env.OPENAI_API_KEY;
    const content = await generateCoverLetter({
      candidateName: "Carlos",
      jobTitle: "Tech Lead",
      resumeText: "Currículo",
      jobDescription: "Vaga",
    });

    expect(content).toContain("[MODO DEMO]");
    expect(content).toContain("Carlos");
  });

  it("retorna conteúdo da API quando OPENAI_API_KEY está configurada", async () => {
    process.env.OPENAI_API_KEY = "sk-test-key";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ choices: [{ message: { content: "Carta personalizada gerada." } }] }),
        { status: 200 },
      ),
    );

    const content = await generateCoverLetter({
      candidateName: "Carlos",
      jobTitle: "Tech Lead",
      resumeText: "Currículo",
      jobDescription: "Vaga",
    });

    expect(content).toBe("Carta personalizada gerada.");
  });
});
