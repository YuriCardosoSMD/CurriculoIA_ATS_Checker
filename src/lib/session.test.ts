import { afterEach, describe, expect, it } from "vitest";
import { signSessionToken, verifySessionToken } from "./session";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("session JWT", () => {
  it("gera e valida token de sessão retornando o userId", async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      JWT_SECRET: "segredo-de-teste-com-mais-de-32-caracteres",
    };

    const token = await signSessionToken("user_123");
    const userId = await verifySessionToken(token);

    expect(userId).toBe("user_123");
  });

  it("retorna null para token inválido ou adulterado", async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      JWT_SECRET: "segredo-de-teste-com-mais-de-32-caracteres",
    };

    expect(await verifySessionToken("token.invalido.aqui")).toBeNull();
  });

  it("exige JWT_SECRET com pelo menos 32 caracteres em produção", async () => {
    process.env = {
      ...originalEnv,
      NODE_ENV: "production",
      JWT_SECRET: "curto",
    };

    await expect(signSessionToken("user_123")).rejects.toThrow("JWT_SECRET");
  });
});
