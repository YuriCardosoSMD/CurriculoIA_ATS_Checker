import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createAnalysisWithinQuota, getUsage, QuotaExceededError } from "@/lib/usage";
import { analyzeResume, AIServiceError } from "@/lib/ai";
import { analyzeSchema, firstZodError } from "@/lib/validators";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const parsed = analyzeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  const usage = await getUsage(user);
  if (!usage.canAnalyze) {
    return NextResponse.json(
      { error: "Você atingiu o limite de análises grátis deste mês. Faça upgrade para o plano PRO." },
      { status: 403 },
    );
  }

  const { jobTitle, resumeText, jobDescription } = parsed.data;

  try {
    const result = await analyzeResume(resumeText, jobTitle, jobDescription);
    const analysis = await createAnalysisWithinQuota(user, {
      jobTitle,
      resumeText,
      jobDescription,
      result,
    });
    return NextResponse.json({ id: analysis.id }, { status: 201 });
  } catch (err) {
    if (err instanceof QuotaExceededError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    if (err instanceof AIServiceError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    console.error("Erro ao processar análise:", err);
    return NextResponse.json(
      { error: "Erro interno ao salvar a análise. Tente novamente." },
      { status: 500 },
    );
  }
}
