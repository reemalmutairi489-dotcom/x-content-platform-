export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { analyzePostPerformance } from "@/lib/claude";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const posts = await prisma.post.findMany({
    where: { postedAt: { gte: yesterday, lt: today } },
    orderBy: { postedAt: "asc" },
  });

  if (posts.length === 0) {
    return NextResponse.json({ message: "No posts yesterday" });
  }

  const analysis = await analyzePostPerformance(
    posts.map((p) => ({
      content: p.generatedContent,
      impressions: p.impressions,
      likes: p.likes,
      reposts: p.reposts,
      replies: p.replies,
    }))
  );

  const postRows = posts
    .map(
      (p, i) => `
    <tr>
      <td style="padding:12px;border-bottom:1px solid #eee;max-width:300px">${p.generatedContent.slice(0, 100)}...</td>
      <td style="padding:12px;border-bottom:1px solid #eee;text-align:center">${p.impressions}</td>
      <td style="padding:12px;border-bottom:1px solid #eee;text-align:center">${p.likes}</td>
      <td style="padding:12px;border-bottom:1px solid #eee;text-align:center">${p.reposts}</td>
      <td style="padding:12px;border-bottom:1px solid #eee;color:#555">${analysis.perPost[i] ?? "-"}</td>
    </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:system-ui,sans-serif;max-width:700px;margin:0 auto;padding:24px;color:#111">
  <h1 style="font-size:24px;font-weight:700;margin-bottom:4px">Daily X Report</h1>
  <p style="color:#666;margin-top:0">${yesterday.toDateString()}</p>

  <table style="width:100%;border-collapse:collapse;margin:24px 0">
    <thead>
      <tr style="background:#f5f5f5">
        <th style="padding:12px;text-align:left">Post</th>
        <th style="padding:12px">Impressions</th>
        <th style="padding:12px">Likes</th>
        <th style="padding:12px">Reposts</th>
        <th style="padding:12px;text-align:left">AI Analysis</th>
      </tr>
    </thead>
    <tbody>${postRows}</tbody>
  </table>

  <div style="background:#f0f7ff;border-radius:8px;padding:20px;margin-top:24px">
    <h2 style="font-size:16px;margin-top:0">Overall Insight</h2>
    <p style="margin:0 0 16px">${analysis.overallInsight}</p>
    <h2 style="font-size:16px">Recommended Next Action</h2>
    <p style="margin:0;font-weight:600">${analysis.nextAction}</p>
  </div>
</body>
</html>`;

  await resend.emails.send({
    from: "X Content Platform <onboarding@resend.dev>",
    to: process.env.REPORT_EMAIL!,
    subject: `X Daily Report — ${yesterday.toDateString()}`,
    html,
  });

  await prisma.strategyLog.create({
    data: {
      recommendation: analysis.nextAction,
      reasoning: analysis.overallInsight,
      appliedAt: new Date(),
    },
  });

  return NextResponse.json({ success: true });
}
