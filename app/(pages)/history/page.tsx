"use client";
import { useState, useEffect } from "react";

type Post = {
  id: string;
  ideaText: string;
  generatedContent: string;
  postedAt: string;
  xPostId: string | null;
  impressions: number;
  likes: number;
  reposts: number;
  replies: number;
  aiAnalysis: string | null;
  lastSyncedAt: string | null;
};

export default function HistoryPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    const res = await fetch("/api/analytics");
    const data = await res.json();
    setPosts(data.posts ?? []);
  }

  async function syncAnalytics() {
    setSyncing(true);
    await fetchPosts();
    setSyncing(false);
  }

  async function sendReport() {
    await fetch("/api/report", { method: "POST" });
    alert("Report sent to your email.");
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Post History</h1>
          <p className="text-gray-400 text-sm mt-1">
            All published posts with live engagement and AI analysis.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={syncAnalytics}
            disabled={syncing}
            className="bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-600"
          >
            {syncing ? "Syncing…" : "Sync Analytics"}
          </button>
          <button
            onClick={sendReport}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Send Report
          </button>
        </div>
      </div>

      {posts.length === 0 ? (
        <p className="text-gray-500 text-sm">No posts yet. Go to Studio to create your first post.</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <p className="text-gray-100 text-sm whitespace-pre-wrap flex-1">
                  {post.generatedContent.slice(0, 200)}
                  {post.generatedContent.length > 200 ? "…" : ""}
                </p>
                {post.xPostId && (
                  <a
                    href={`https://x.com/i/web/status/${post.xPostId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-xs shrink-0 underline"
                  >
                    View on X
                  </a>
                )}
              </div>

              <div className="flex gap-6 text-sm">
                <Metric label="Impressions" value={post.impressions} />
                <Metric label="Likes" value={post.likes} />
                <Metric label="Reposts" value={post.reposts} />
                <Metric label="Replies" value={post.replies} />
              </div>

              {post.aiAnalysis && (
                <div className="bg-blue-950/20 border border-blue-900/40 rounded-lg px-4 py-3">
                  <p className="text-xs text-blue-300">{post.aiAnalysis}</p>
                </div>
              )}

              <p className="text-xs text-gray-600">
                Posted {new Date(post.postedAt).toLocaleString()}
                {post.lastSyncedAt &&
                  ` · Synced ${new Date(post.lastSyncedAt).toLocaleString()}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="text-white font-semibold">{value.toLocaleString()}</div>
      <div className="text-gray-500 text-xs">{label}</div>
    </div>
  );
}
