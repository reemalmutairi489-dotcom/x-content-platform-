export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTweetMetrics } from "@/lib/twitter";
import { analyzePostPerformance } from "@/lib/claude";

export async function GET() {
  const posts = await prisma.post.findMany({
    orderBy: { postedAt: "desc" },
    take: 20,
  });

  const postsWithMetrics = await Promise.all(
    posts.map(async (post) => {
      if (post.xPostId) {
        try {
          const metrics = await getTweetMetrics(post.xPostId);
          await prisma.post.update({
            where: { id: post.id },
            data: { ...metrics, lastSyncedAt: new Date() },
          });
          return { ...post, ...metrics };
        } catch {
          return post;
        }
      }
      return post;
    })
  );

  const recentWithMetrics = postsWithMetrics.filter((p) => p.xPostId).slice(0, 5);
  if (recentWithMetrics.length > 0) {
    const analysis = await analyzePostPerformance(
      recentWithMetrics.map((p) => ({
        content: p.generatedContent,
        impressions: p.impressions,
        likes: p.likes,
        reposts: p.reposts,
        replies: p.replies,
      }))
    );

    await Promise.all(
      recentWithMetrics.map((post, i) =>
        prisma.post.update({
          where: { id: post.id },
          data: { aiAnalysis: analysis.perPost[i] ?? null },
        })
      )
    );

    if (analysis.nextAction) {
      await prisma.strategyLog.create({
        data: {
          recommendation: analysis.nextAction,
          reasoning: analysis.overallInsight,
        },
      });
    }
  }

  return NextResponse.json({ posts: postsWithMetrics });
}
