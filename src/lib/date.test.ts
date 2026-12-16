import { describe, expect, it } from "vitest";
import { formatDateBR, formatRelativeDateBR } from "./date";

describe("date helpers (America/Sao_Paulo)", () => {
  it("formata data respeitando o fuso horário America/Sao_Paulo", () => {
    // 2026-12-17T01:30:00Z corresponde a 2026-12-16 22:30 em São Paulo (UTC-3)
    expect(formatDateBR("2026-12-17T01:30:00.000Z")).toBe("16/12/2026");
  });

  it("retorna data relativa correta em português", () => {
    const now = new Date("2026-12-16T15:00:00.000Z");
    expect(formatRelativeDateBR("2026-12-16T12:00:00.000Z", now)).toBe("hoje");
    expect(formatRelativeDateBR("2026-12-15T12:00:00.000Z", now)).toBe("ontem");
    expect(formatRelativeDateBR("2026-12-10T12:00:00.000Z", now)).toBe("há 6 dias");
  });
});
