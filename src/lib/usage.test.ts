import { describe, expect, it, vi } from "vitest";
import type { CurrentUser } from "./auth";
import { createAnalysisWithinQuota, FREE_MONTHLY_LIMIT, QuotaExceededError } from "./usage";

const sampleInput = {
  jobTitle: "Dev Full Stack",
  resumeText: "Currículo completo",
  jobDescription: "Descrição da vaga",
  result: {
    score: 80,
    summary: "Boa compatibilidade",
    strengths: ["TypeScript"],
    weaknesses: [],
    missingKeywords: ["Docker"],
    suggestions: ["Adicionar métricas"],
  },
};

describe("createAnalysisWithinQuota", () => {
  it("bloqueia criação dentro da transação quando o usuário FREE atinge o limite mensal", async () => {
    const user: CurrentUser = { id: "u1", name: "Ana", email: "ana@ex.com", plan: "FREE" };
    const createMock = vi.fn();
    const fakeDb = {
      $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          analysis: {
            count: vi.fn().mockResolvedValue(FREE_MONTHLY_LIMIT),
            create: createMock,
          },
        }),
    };

    await expect(
      createAnalysisWithinQuota(user, sampleInput, fakeDb as never),
    ).rejects.toThrow(QuotaExceededError);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("permite criação quando usuário FREE está abaixo do limite", async () => {
    const user: CurrentUser = { id: "u1", name: "Ana", email: "ana@ex.com", plan: "FREE" };
    const createMock = vi.fn().mockResolvedValue({ id: "analysis_1" });
    const fakeDb = {
      $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          analysis: {
            count: vi.fn().mockResolvedValue(FREE_MONTHLY_LIMIT - 1),
            create: createMock,
          },
        }),
    };

    const created = await createAnalysisWithinQuota(user, sampleInput, fakeDb as never);
    expect(created).toEqual({ id: "analysis_1" });
    expect(createMock).toHaveBeenCalledTimes(1);
  });

  it("permite criação sem limite para usuário PRO", async () => {
    const user: CurrentUser = { id: "u2", name: "Bruno", email: "b@ex.com", plan: "PRO" };
    const countMock = vi.fn();
    const createMock = vi.fn().mockResolvedValue({ id: "analysis_pro" });
    const fakeDb = {
      $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          analysis: {
            count: countMock,
            create: createMock,
          },
        }),
    };

    const created = await createAnalysisWithinQuota(user, sampleInput, fakeDb as never);
    expect(created).toEqual({ id: "analysis_pro" });
    expect(countMock).not.toHaveBeenCalled();
  });
});
