import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { generateCoverLetter, AIServiceError } from "@/lib/ai";
import { MAX_COVER_LETTERS_PER_ANALYSIS } from "@/lib/plans";
import { coverLetterSchema, firstZodError } from "@/lib/validators";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  if (user.plan !== "PRO") {
    return NextResponse.json(
      { error: "A carta de apresentação é exclusiva do plano PRO." },
      { status: 403 },
    );
  }

  const parsed = coverLetterSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
  }

  // Garante que a análise pertence ao usuário logado
  const analysis = await prisma.analysis.findFirst({
    where: { id: parsed.data.analysisId, userId: user.id },
  });
  if (!analysis) return NextResponse.json({ error: "Análise não encontrada" }, { status: 404 });

  const existingCount = await prisma.coverLetter.count({
    where: { analysisId: analysis.id, userId: user.id },
  });
  if (existingCount >= MAX_COVER_LETTERS_PER_ANALYSIS) {
    return NextResponse.json(
      { error: `Limite de ${MAX_COVER_LETTERS_PER_ANALYSIS} cartas de apresentação por análise atingido.` },
      { status: 429 },
    );
  }

  try {
    const content = await generateCoverLetter({
      candidateName: user.name,
      jobTitle: analysis.jobTitle,
      resumeText: analysis.resumeText,
      jobDescription: analysis.jobDescription,
    });
    const letter = await prisma.coverLetter.create({
      data: { userId: user.id, analysisId: analysis.id, content },
    });
    return NextResponse.json({ content: letter.content }, { status: 201 });
  } catch (err) {
    if (err instanceof AIServiceError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    console.error("Erro ao gerar carta de apresentação:", err);
    return NextResponse.json(
      { error: "Erro interno ao gerar carta de apresentação. Tente novamente." },
      { status: 500 },
    );
  }
}
