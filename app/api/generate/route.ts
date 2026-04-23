export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { generateContentOptions } from "@/lib/claude";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { idea } = await req.json();

  if (!idea?.trim()) {
    return NextResponse.json({ error: "Idea is required" }, { status: 400 });
  }

  const recentLogs = await prisma.strategyLog.findMany({
    orderBy: { date: "desc" },
    take: 5,
  });

  const strategyContext = recentLogs
    .map((l) => `- ${l.recommendation}`)
    .join("\n");

  const options = await generateContentOptions(idea, strategyContext);

  return NextResponse.json({ options });
}
