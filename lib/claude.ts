import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateContentOptions(
  idea: string,
  strategyContext: string
): Promise<{ single: string; shortThread: string[]; longThread: string[] }> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    system: `You are an expert X (Twitter) content strategist for a marketing/agency brand.
You write professional, engaging, and authentic content that drives real engagement.
Never copy competitor content. Always write original, value-driven posts.
${strategyContext ? `\n\nCurrent strategy insights:\n${strategyContext}` : ""}`,
    messages: [
      {
        role: "user",
        content: `Generate 3 content options for X based on this idea: "${idea}"

Return a JSON object with exactly this structure:
{
  "single": "A single tweet (max 280 chars) — punchy and high-impact",
  "shortThread": ["tweet 1", "tweet 2", "tweet 3"],
  "longThread": ["tweet 1", "tweet 2", "tweet 3", "tweet 4", "tweet 5"]
}

Rules:
- Each tweet max 280 characters
- Use line breaks for readability
- Add relevant hashtags sparingly (max 2)
- Make it feel human, not corporate
- Focus on value and insight, not promotion
- Return ONLY the JSON, no other text`,
      },
    ],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Invalid AI response format");
  return JSON.parse(jsonMatch[0]);
}

export async function rewriteContent(
  original: string,
  edits: string
): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 500,
    messages: [
      {
        role: "user",
        content: `Rewrite this X post based on the requested edits.

Original post:
${original}

Requested edits:
${edits}

Return ONLY the rewritten post text, nothing else. Max 280 characters per tweet.`,
      },
    ],
  });

  return message.content[0].type === "text" ? message.content[0].text.trim() : original;
}

export async function analyzeCompetitor(
  handle: string,
  tweets: Array<{ text: string; likes: number; reposts: number; replies: number; hour: number }>
): Promise<{ summary: string; bestHours: number[]; recommendations: string[] }> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    messages: [
      {
        role: "user",
        content: `Analyze this X account's content performance for a marketing/agency competitor: @${handle}

Recent tweets data:
${JSON.stringify(tweets, null, 2)}

Return a JSON object:
{
  "summary": "2-3 sentence analysis of their content strategy",
  "bestHours": [array of top 3 posting hours 0-23],
  "recommendations": ["3-5 specific actionable recommendations for what to post, what to avoid, and how to beat their engagement"]
}

Return ONLY the JSON.`,
      },
    ],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Invalid AI response");
  return JSON.parse(jsonMatch[0]);
}

export async function analyzePostPerformance(
  posts: Array<{
    content: string;
    impressions: number;
    likes: number;
    reposts: number;
    replies: number;
  }>
): Promise<{ perPost: string[]; overallInsight: string; nextAction: string }> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    messages: [
      {
        role: "user",
        content: `Analyze these X posts' performance and provide improvement insights:

${JSON.stringify(posts, null, 2)}

Return JSON:
{
  "perPost": ["one-sentence analysis per post matching the input array order"],
  "overallInsight": "what's working and what's not overall",
  "nextAction": "one specific recommendation for the next post"
}

Return ONLY the JSON.`,
      },
    ],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Invalid AI response");
  return JSON.parse(jsonMatch[0]);
}

export async function getStrategyRecommendations(
  competitorData: string,
  recentPostsData: string
): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1000,
    messages: [
      {
        role: "user",
        content: `Based on competitor analysis and recent post performance, give strategy recommendations:

Competitor insights:
${competitorData}

Recent post performance:
${recentPostsData}

Provide 3-5 specific, actionable strategy recommendations for what to post, when to post, and content format to use. Be specific and data-driven.`,
      },
    ],
  });

  return message.content[0].type === "text" ? message.content[0].text.trim() : "";
}
