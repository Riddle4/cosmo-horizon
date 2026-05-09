import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { runAnalysis } from "@/lib/services";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: "Non autorise." }, { status: 401 });
    }
    const { id } = await params;
    const item = await runAnalysis(id);
    return NextResponse.json({ item });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Analyse impossible." },
      { status: 400 }
    );
  }
}
