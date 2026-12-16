import { describe, expect, it } from "vitest";
import { parseStringArray } from "./json";

describe("parseStringArray", () => {
  it("retorna array de strings quando JSON é válido", () => {
    expect(parseStringArray('["TypeScript", "Prisma"]')).toEqual(["TypeScript", "Prisma"]);
  });

  it("filtra valores que não são strings", () => {
    expect(parseStringArray('["ok", 123, null, "valido"]')).toEqual(["ok", "valido"]);
  });

  it("retorna array vazio para JSON inválido ou objeto", () => {
    expect(parseStringArray("{invalido")).toEqual([]);
    expect(parseStringArray('{"a": 1}')).toEqual([]);
  });
});
