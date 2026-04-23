import { NextRequest, NextResponse } from "next/server";
import { rewriteContent } from "@/lib/claude";

export async function POST(req: NextRequest) {
  const { original, edits } = await req.json();
  if (!original || !edits) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const rewritten = await rewriteContent(original, edits);
  return NextResponse.json({ rewritten });
}
