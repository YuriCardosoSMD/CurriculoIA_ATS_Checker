import { describe, expect, it } from "vitest";
import {
  aiAnalysisSchema,
  analyzeSchema,
  firstZodError,
  loginSchema,
  registerSchema,
} from "./validators";

describe("registerSchema", () => {
  it("aceita dados válidos e normaliza o e-mail", () => {
    const result = registerSchema.safeParse({
      name: "  Maria Silva  ",
      email: "  MARIA@Example.COM ",
      password: "Password123",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Maria Silva");
      expect(result.data.email).toBe("maria@example.com");
    }
  });

  it("rejeita senha com menos de 8 caracteres", () => {
    const result = registerSchema.safeParse({
      name: "Maria",
      email: "maria@example.com",
      password: "123",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(firstZodError(result.error)).toContain("8 caracteres");
    }
  });
});

describe("loginSchema", () => {
  it("rejeita e-mail inválido", () => {
    const result = loginSchema.safeParse({ email: "invalido", password: "abc" });
    expect(result.success).toBe(false);
  });
});

describe("analyzeSchema", () => {
  it("exige tamanho mínimo de currículo e descrição da vaga", () => {
    const result = analyzeSchema.safeParse({
      jobTitle: "Dev",
      resumeText: "curto",
      jobDescription: "curto",
    });
    expect(result.success).toBe(false);
  });

  it("aceita entrada dentro dos limites", () => {
    const result = analyzeSchema.safeParse({
      jobTitle: "Desenvolvedor Backend",
      resumeText: "a".repeat(200),
      jobDescription: "b".repeat(50),
    });
    expect(result.success).toBe(true);
  });
});

describe("aiAnalysisSchema", () => {
  it("faz coerção, arredondamento e clamp de score entre 0 e 100", () => {
    const high = aiAnalysisSchema.parse({ score: "135.7", summary: "Bom perfil" });
    const low = aiAnalysisSchema.parse({ score: -12, summary: "Baixa aderência" });

    expect(high.score).toBe(100);
    expect(low.score).toBe(0);
    expect(high.strengths).toEqual([]);
    expect(high.missingKeywords).toEqual([]);
  });
});
