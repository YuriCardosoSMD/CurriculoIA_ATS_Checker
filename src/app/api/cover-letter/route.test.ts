import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGetCurrentUser, mockFindFirst, mockCount, mockCreate, mockGenerateCoverLetter } = vi.hoisted(() => ({
  mockGetCurrentUser: vi.fn(),
  mockFindFirst: vi.fn(),
  mockCount: vi.fn(),
  mockCreate: vi.fn(),
  mockGenerateCoverLetter: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getCurrentUser: mockGetCurrentUser,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    analysis: { findFirst: mockFindFirst },
    coverLetter: { count: mockCount, create: mockCreate },
  },
}));

vi.mock("@/lib/ai", () => ({
  AIServiceError: class AIServiceError extends Error {},
  generateCoverLetter: mockGenerateCoverLetter,
}));

import { MAX_COVER_LETTERS_PER_ANALYSIS } from "@/lib/plans";
import { POST } from "./route";

describe("POST /api/cover-letter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetCurrentUser.mockResolvedValue({
      id: "user_1",
      name: "Ana",
      email: "ana@ex.com",
      plan: "PRO",
    });
    mockFindFirst.mockResolvedValue({
      id: "analysis_1",
      userId: "user_1",
      jobTitle: "Dev",
      resumeText: "Currículo",
      jobDescription: "Vaga",
    });
  });

  it("retorna 429 quando a análise já possui 5 cartas geradas", async () => {
    mockCount.mockResolvedValue(MAX_COVER_LETTERS_PER_ANALYSIS);

    const req = new Request("http://localhost/api/cover-letter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysisId: "analysis_1" }),
    });

    const res = await POST(req);
    const body = (await res.json()) as { error?: string };

    expect(res.status).toBe(429);
    expect(body.error).toContain("5 cartas");
    expect(mockGenerateCoverLetter).not.toHaveBeenCalled();
  });

  it("gera carta normalmente quando abaixo do limite", async () => {
    mockCount.mockResolvedValue(2);
    mockGenerateCoverLetter.mockResolvedValue("Carta gerada");
    mockCreate.mockResolvedValue({ content: "Carta gerada" });

    const req = new Request("http://localhost/api/cover-letter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysisId: "analysis_1" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
  });
});
