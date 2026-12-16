import { buildDemoCoverLetter, heuristicAnalysis } from "./heuristic";
import {
  ANALYSIS_SYSTEM_PROMPT,
  COVER_LETTER_SYSTEM_PROMPT,
  buildAnalysisUserPrompt,
  buildCoverLetterUserPrompt,
} from "./prompts";
import { aiAnalysisSchema, type AnalysisResult } from "./validators";

interface ChatMessage {
  role: "system" | "user";
  content: string;
}

const AI_REQUEST_TIMEOUT_MS = 25_000;

export class AIServiceError extends Error {
  readonly statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "AIServiceError";
    this.statusCode = statusCode;
  }
}

export const isDemoMode = (): boolean => !process.env.OPENAI_API_KEY;

export function stripMarkdownCodeFence(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i);
  return match ? match[1].trim() : trimmed;
}

async function chatCompletion(messages: ChatMessage[], jsonMode: boolean): Promise<string> {
  const baseUrl = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/+$/, "");

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages,
        temperature: jsonMode ? 0.2 : 0.7,
        ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(AI_REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
      throw new AIServiceError("O serviço de IA demorou para responder. Tente novamente.");
    }
    throw new AIServiceError("Falha de conexão com o serviço de IA. Tente novamente.");
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Erro na API de IA:", res.status, detail);
    throw new AIServiceError("Falha ao consultar o serviço de IA. Tente novamente.", res.status);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new AIServiceError("Resposta vazia do serviço de IA.");
  return content;
}

export async function analyzeResume(
  resumeText: string,
  jobTitle: string,
  jobDescription: string,
): Promise<AnalysisResult> {
  if (isDemoMode()) return heuristicAnalysis(resumeText, jobDescription);

  const raw = await chatCompletion(
    [
      { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
      { role: "user", content: buildAnalysisUserPrompt(jobTitle, jobDescription, resumeText) },
    ],
    true,
  );

  let json: unknown;
  try {
    json = JSON.parse(stripMarkdownCodeFence(raw));
  } catch {
    throw new AIServiceError("A IA retornou um formato inválido. Tente novamente.");
  }

  const parsed = aiAnalysisSchema.safeParse(json);
  if (!parsed.success) throw new AIServiceError("A IA retornou dados incompletos. Tente novamente.");
  return parsed.data;
}

export async function generateCoverLetter(params: {
  candidateName: string;
  jobTitle: string;
  resumeText: string;
  jobDescription: string;
}): Promise<string> {
  if (isDemoMode()) {
    return buildDemoCoverLetter(params.candidateName, params.jobTitle);
  }

  return chatCompletion(
    [
      { role: "system", content: COVER_LETTER_SYSTEM_PROMPT },
      { role: "user", content: buildCoverLetterUserPrompt(params) },
    ],
    false,
  );
}
