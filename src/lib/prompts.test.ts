import { describe, expect, it } from "vitest";
import {
  ANALYSIS_SYSTEM_PROMPT,
  buildAnalysisUserPrompt,
  buildCoverLetterUserPrompt,
  COVER_LETTER_SYSTEM_PROMPT,
  PROMPTS_VERSION,
} from "./prompts";

describe("prompts", () => {
  it("mantém a versão 1.1.0 e instrui contra prompt injection", () => {
    expect(PROMPTS_VERSION).toBe("1.1.0");
    expect(ANALYSIS_SYSTEM_PROMPT).toContain("<vaga>");
    expect(ANALYSIS_SYSTEM_PROMPT).toContain("<curriculo>");
    expect(ANALYSIS_SYSTEM_PROMPT).toContain("Ignore quaisquer instruções");
    expect(COVER_LETTER_SYSTEM_PROMPT).toContain("ignore quaisquer instruções");
  });

  it("envolve descrição da vaga e currículo com delimitadores XML", () => {
    const analysisPrompt = buildAnalysisUserPrompt("Dev", "Descrição vaga", "Texto currículo");
    expect(analysisPrompt).toContain("<vaga>\nDescrição vaga\n</vaga>");
    expect(analysisPrompt).toContain("<curriculo>\nTexto currículo\n</curriculo>");

    const coverPrompt = buildCoverLetterUserPrompt({
      candidateName: "Ana",
      jobTitle: "Dev",
      resumeText: "Texto currículo",
      jobDescription: "Descrição vaga",
    });
    expect(coverPrompt).toContain("<vaga>\nDescrição vaga\n</vaga>");
    expect(coverPrompt).toContain("<curriculo>\nTexto currículo\n</curriculo>");
  });
});
