export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = [6, 8, 9, 10, 12, 14, 16, 18, 20, 21];

async function getBestHours(): Promise<number[]> {
  const snapshots = await prisma.competitorSnapshot.findMany({
    orderBy: { capturedAt: "desc" },
    take: 10,
  });

  const hourCounts: Record<number, number> = {};
  for (const s of snapshots) {
    const hours: number[] = JSON.parse(s.bestHours);
    for (const h of hours) {
      hourCounts[h] = (hourCounts[h] ?? 0) + 1;
    }
  }

  return Object.entries(hourCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([h]) => Number(h));
}

async function getRecentStrategy() {
  return prisma.strategyLog.findMany({
    orderBy: { date: "desc" },
    take: 10,
  });
}

export default async function StrategyPage() {
  const [bestHours, strategyLogs] = await Promise.all([
    getBestHours(),
    getRecentStrategy(),
  ]);

  const contentMix = [
    { type: "Single Tweet", pct: 50, desc: "Quick insights, stats, hot takes" },
    { type: "Short Thread", pct: 30, desc: "Step-by-step value and how-tos" },
    { type: "Long Thread", pct: 20, desc: "Deep dives and case studies" },
  ];

  const designIdeas = [
    "Bold stat on dark background — single number, large font",
    "Before/after comparison with minimal design",
    "Quote card with client testimonial",
    "Process breakdown as numbered list visual",
    "Industry trend chart screenshot with commentary",
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-white">Strategy Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">
          Data-driven recommendations based on competitor analysis.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
          Optimal Posting Times
        </h2>
        {bestHours.length > 0 ? (
          <div className="flex gap-4 flex-wrap">
            {bestHours.map((h, i) => (
              <div
                key={h}
                className={`border rounded-xl px-6 py-4 text-center ${
                  i === 0
                    ? "border-blue-500 bg-blue-950/30"
                    : "border-gray-700 bg-gray-900"
                }`}
              >
                <div className="text-2xl font-bold text-white">{h}:00</div>
                <div className="text-xs text-gray-400 mt-1">
                  {i === 0 ? "Best time" : `#${i + 1}`}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">
            Add competitors to get posting time recommendations.
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
          Content Mix
        </h2>
        <div className="space-y-3">
          {contentMix.map((item) => (
            <div key={item.type} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium text-sm">{item.type}</span>
                <span className="text-blue-400 font-bold text-sm">{item.pct}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-1.5 mb-2">
                <div
                  className="bg-blue-500 h-1.5 rounded-full"
                  style={{ width: `${item.pct}%` }}
                />
              </div>
              <p className="text-xs text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
          Design Ideas
        </h2>
        <ul className="space-y-2">
          {designIdeas.map((idea, i) => (
            <li key={i} className="flex gap-3 text-sm text-gray-300">
              <span className="text-gray-600 font-mono">{i + 1}.</span>
              {idea}
            </li>
          ))}
        </ul>
      </section>

      {strategyLogs.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            AI Strategy Log
          </h2>
          <div className="space-y-3">
            {strategyLogs.map((log) => (
              <div key={log.id} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                <p className="text-sm text-white">{log.recommendation}</p>
                {log.reasoning && (
                  <p className="text-xs text-gray-500 mt-1">{log.reasoning}</p>
                )}
                <p className="text-xs text-gray-600 mt-2">
                  {new Date(log.date).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
