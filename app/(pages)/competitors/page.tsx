"use client";
import { useState, useEffect } from "react";

type Snapshot = {
  capturedAt: string;
  avgEngagement: number;
  aiSummary: string | null;
  bestHours: string;
};

type Competitor = {
  id: string;
  xHandle: string;
  lastAnalyzedAt: string | null;
  snapshots: Snapshot[];
};

type Analysis = {
  summary: string;
  bestHours: number[];
  recommendations: string[];
};

export default function CompetitorsPage() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [handle, setHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<{ handle: string; data: Analysis } | null>(null);

  useEffect(() => {
    fetch("/api/competitors")
      .then((r) => r.json())
      .then((d) => setCompetitors(d.competitors ?? []));
  }, []);

  async function addCompetitor() {
    if (!handle.trim()) return;
    setLoading(true);
    setAnalysis(null);
    const res = await fetch("/api/competitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ handle }),
    });
    const data = await res.json();
    setAnalysis({ handle: handle.replace("@", ""), data: data.analysis });
    const updated = await fetch("/api/competitors").then((r) => r.json());
    setCompetitors(updated.competitors ?? []);
    setHandle("");
    setLoading(false);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Competitor Intelligence</h1>
        <p className="text-gray-400 text-sm mt-1">
          Add competitor X handles to analyze their strategy and get recommendations.
        </p>
      </div>

      <div className="flex gap-3">
        <input
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
          placeholder="@competitorhandle"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addCompetitor()}
          disabled={loading}
        />
        <button
          onClick={addCompetitor}
          disabled={loading || !handle.trim()}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? "Analyzing…" : "Analyze"}
        </button>
      </div>

      {analysis && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-white">@{analysis.handle} — Analysis</h2>
          <p className="text-gray-300 text-sm">{analysis.data.summary}</p>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">Best Posting Hours</div>
            <div className="flex gap-2">
              {analysis.data.bestHours.map((h) => (
                <span key={h} className="bg-blue-900/40 text-blue-300 text-xs px-3 py-1 rounded-full">
                  {h}:00
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">Recommendations</div>
            <ul className="space-y-2">
              {analysis.data.recommendations.map((r, i) => (
                <li key={i} className="text-sm text-gray-300 flex gap-2">
                  <span className="text-blue-400 font-bold shrink-0">→</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {competitors.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            Tracked Competitors
          </h2>
          {competitors.map((c) => (
            <div key={c.id} className="bg-gray-900 border border-gray-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-white">@{c.xHandle}</span>
                {c.lastAnalyzedAt && (
                  <span className="text-xs text-gray-500">
                    Last analyzed {new Date(c.lastAnalyzedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
              {c.snapshots[0] && (
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">{c.snapshots[0].aiSummary}</p>
                  <p className="text-xs text-gray-500">
                    Avg engagement: {c.snapshots[0].avgEngagement.toFixed(1)} · Best hours:{" "}
                    {JSON.parse(c.snapshots[0].bestHours)
                      .map((h: number) => `${h}:00`)
                      .join(", ")}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
