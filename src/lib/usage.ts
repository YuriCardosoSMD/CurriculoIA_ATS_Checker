import { prisma } from "./db";
import type { CurrentUser } from "./auth";
import { FREE_MONTHLY_LIMIT } from "./plans";
import type { AnalysisResult } from "./validators";

export { FREE_MONTHLY_LIMIT };

export interface UsageInfo {
  used: number;
  limit: number | null; // null = ilimitado
  remaining: number | null;
  canAnalyze: boolean;
}

export class QuotaExceededError extends Error {
  constructor(message = "Você atingiu o limite de análises grátis deste mês. Faça upgrade para o plano PRO.") {
    super(message);
    this.name = "QuotaExceededError";
  }
}

export function startOfCurrentMonth(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function getUsage(user: CurrentUser): Promise<UsageInfo> {
  const used = await prisma.analysis.count({
    where: { userId: user.id, createdAt: { gte: startOfCurrentMonth() } },
  });

  if (user.plan === "PRO") {
    return { used, limit: null, remaining: null, canAnalyze: true };
  }

  const remaining = Math.max(0, FREE_MONTHLY_LIMIT - used);
  return { used, limit: FREE_MONTHLY_LIMIT, remaining, canAnalyze: remaining > 0 };
}

export async function createAnalysisWithinQuota(
  user: CurrentUser,
  input: {
    jobTitle: string;
    resumeText: string;
    jobDescription: string;
    result: AnalysisResult;
  },
  db: typeof prisma = prisma,
) {
  return db.$transaction(async (tx) => {
    if (user.plan !== "PRO") {
      const used = await tx.analysis.count({
        where: { userId: user.id, createdAt: { gte: startOfCurrentMonth() } },
      });
      if (used >= FREE_MONTHLY_LIMIT) {
        throw new QuotaExceededError();
      }
    }

    return tx.analysis.create({
      data: {
        userId: user.id,
        jobTitle: input.jobTitle,
        resumeText: input.resumeText,
        jobDescription: input.jobDescription,
        score: input.result.score,
        summary: input.result.summary,
        strengths: JSON.stringify(input.result.strengths),
        weaknesses: JSON.stringify(input.result.weaknesses),
        missingKeywords: JSON.stringify(input.result.missingKeywords),
        suggestions: JSON.stringify(input.result.suggestions),
      },
    });
  });
}
