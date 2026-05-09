import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { generateWeeklyReport } from "@/lib/services";

export async function POST() {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: "Non autorise." }, { status: 401 });
    }
    const report = await generateWeeklyReport();
    return NextResponse.json({ report });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Rapport impossible." },
      { status: 400 }
    );
  }
}
