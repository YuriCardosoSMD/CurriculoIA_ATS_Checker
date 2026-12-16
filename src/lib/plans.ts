export type Plan = "FREE" | "PRO";

export const FREE_MONTHLY_LIMIT = 3;
export const MAX_COVER_LETTERS_PER_ANALYSIS = 5;

export function isPlanSimulationAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_PLAN_SIMULATION === "true";
}
