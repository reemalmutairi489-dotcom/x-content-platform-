export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { postTweet, postThread } from "@/lib/twitter";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { idea, content, type } = await req.json();

  if (!content) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  let xPostId: string;
  let finalContent: string;

  if (type === "thread" && Array.isArray(content)) {
    xPostId = await postThread(content);
    finalContent = content.join("\n\n---\n\n");
  } else {
    xPostId = await postTweet(content);
    finalContent = content;
  }

  const post = await prisma.post.create({
    data: {
      ideaText: idea,
      generatedContent: finalContent,
      xPostId,
    },
  });

  return NextResponse.json({ success: true, postId: post.id, xPostId });
}
