import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { collectContentFromUrl } from "@/lib/services";

export async function POST(request: Request) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: "Non autorise." }, { status: 401 });
    }
    const body = await request.json();
    const item = await collectContentFromUrl({ url: body.url, sourceId: body.sourceId });
    return NextResponse.json({ item });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Collecte impossible." },
      { status: 400 }
    );
  }
}
