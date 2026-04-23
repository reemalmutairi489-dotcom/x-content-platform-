import { TwitterApi } from "twitter-api-v2";

export function getTwitterClient() {
  return new TwitterApi({
    appKey: process.env.TWITTER_API_KEY!,
    appSecret: process.env.TWITTER_API_SECRET!,
    accessToken: process.env.TWITTER_ACCESS_TOKEN!,
    accessSecret: process.env.TWITTER_ACCESS_SECRET!,
  });
}

export async function postTweet(text: string): Promise<string> {
  const client = getTwitterClient();
  const tweet = await client.v2.tweet(text);
  return tweet.data.id;
}

export async function postThread(tweets: string[]): Promise<string> {
  const client = getTwitterClient();
  let lastId: string | undefined;
  let firstId: string | undefined;

  for (const text of tweets) {
    const payload = lastId
      ? { text, reply: { in_reply_to_tweet_id: lastId } }
      : { text };
    const response = await client.v2.tweet(payload);
    if (!firstId) firstId = response.data.id;
    lastId = response.data.id;
  }

  return firstId!;
}

export async function getTweetMetrics(
  tweetId: string
): Promise<{ impressions: number; likes: number; reposts: number; replies: number }> {
  const client = getTwitterClient();
  const tweet = await client.v2.singleTweet(tweetId, {
    "tweet.fields": ["public_metrics"],
  });

  const m = tweet.data.public_metrics;
  return {
    impressions: m?.impression_count ?? 0,
    likes: m?.like_count ?? 0,
    reposts: m?.retweet_count ?? 0,
    replies: m?.reply_count ?? 0,
  };
}

export async function getUserRecentTweets(
  username: string
): Promise<Array<{ text: string; likes: number; reposts: number; replies: number; hour: number }>> {
  const client = getTwitterClient();

  const user = await client.v2.userByUsername(username);
  if (!user.data) return [];

  const timeline = await client.v2.userTimeline(user.data.id, {
    max_results: 20,
    "tweet.fields": ["public_metrics", "created_at"],
    exclude: ["retweets", "replies"],
  });

  return (timeline.data.data ?? []).map((tweet) => ({
    text: tweet.text,
    likes: tweet.public_metrics?.like_count ?? 0,
    reposts: tweet.public_metrics?.retweet_count ?? 0,
    replies: tweet.public_metrics?.reply_count ?? 0,
    hour: tweet.created_at ? new Date(tweet.created_at).getHours() : 12,
  }));
}
