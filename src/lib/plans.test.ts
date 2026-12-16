import { afterEach, describe, expect, it } from "vitest";
import { isPlanSimulationAllowed } from "./plans";
import { startOfCurrentMonth } from "./usage";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("isPlanSimulationAllowed", () => {
  it("permite fora de produção", () => {
    process.env = { ...originalEnv, NODE_ENV: "development" };
    delete process.env.ALLOW_PLAN_SIMULATION;
    expect(isPlanSimulationAllowed()).toBe(true);
  });

  it("bloqueia em produção por padrão e libera com ALLOW_PLAN_SIMULATION=true", () => {
    process.env = { ...originalEnv, NODE_ENV: "production" };
    delete process.env.ALLOW_PLAN_SIMULATION;
    expect(isPlanSimulationAllowed()).toBe(false);

    process.env.ALLOW_PLAN_SIMULATION = "true";
    expect(isPlanSimulationAllowed()).toBe(true);
  });
});

describe("startOfCurrentMonth", () => {
  it("calcula o primeiro dia do mês em UTC", () => {
    const date = new Date("2026-12-16T23:59:59.000Z");
    expect(startOfCurrentMonth(date).toISOString()).toBe("2026-12-01T00:00:00.000Z");
  });
});
