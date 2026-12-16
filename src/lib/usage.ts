import { prisma } from "./db";
import type { CurrentUser } from "./auth";
import { FREE_MONTHLY_LIMIT } from "./plans";

export { FREE_MONTHLY_LIMIT };

export interface UsageInfo {
  used: number;
  limit: number | null; // null = ilimitado
  remaining: number | null;
  canAnalyze: boolean;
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
