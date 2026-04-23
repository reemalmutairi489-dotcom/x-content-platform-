export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserRecentTweets } from "@/lib/twitter";
import { analyzeCompetitor } from "@/lib/claude";

export async function GET() {
  const competitors = await prisma.competitor.findMany({
    include: { snapshots: { orderBy: { capturedAt: "desc" }, take: 1 } },
    orderBy: { addedAt: "desc" },
  });
  return NextResponse.json({ competitors });
}

export async function POST(req: NextRequest) {
  const { handle } = await req.json();
  if (!handle?.trim()) {
    return NextResponse.json({ error: "Handle is required" }, { status: 400 });
  }

  const cleanHandle = handle.replace("@", "").trim();

  const existing = await prisma.competitor.findUnique({
    where: { xHandle: cleanHandle },
  });

  const competitor =
    existing ??
    (await prisma.competitor.create({
      data: { xHandle: cleanHandle },
    }));

  const tweets = await getUserRecentTweets(cleanHandle);
  const analysis = await analyzeCompetitor(cleanHandle, tweets);

  const bestHoursStr = JSON.stringify(analysis.bestHours);
  const topPostsStr = JSON.stringify(tweets.slice(0, 5));

  await prisma.competitorSnapshot.create({
    data: {
      competitorId: competitor.id,
      topPosts: topPostsStr,
      bestHours: bestHoursStr,
      avgEngagement:
        tweets.length > 0
          ? tweets.reduce((s, t) => s + t.likes + t.reposts, 0) / tweets.length
          : 0,
      aiSummary: analysis.summary,
    },
  });

  await prisma.competitor.update({
    where: { id: competitor.id },
    data: { lastAnalyzedAt: new Date() },
  });

  await prisma.strategyLog.create({
    data: {
      recommendation: analysis.recommendations.join(" | "),
      reasoning: `Competitor analysis of @${cleanHandle}`,
    },
  });

  return NextResponse.json({
    competitor,
    analysis,
  });
}
