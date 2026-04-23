"use client";
import { useState } from "react";

type ContentOptions = {
  single: string;
  shortThread: string[];
  longThread: string[];
};

type SelectedOption =
  | { type: "single"; content: string }
  | { type: "thread"; content: string[] };

export default function StudioPage() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<ContentOptions | null>(null);
  const [selected, setSelected] = useState<SelectedOption | null>(null);
  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(false);
  const [approval, setApproval] = useState("");

  async function generate() {
    if (!idea.trim()) return;
    setLoading(true);
    setOptions(null);
    setSelected(null);
    setPosted(false);
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idea }),
    });
    const data = await res.json();
    setOptions(data.options);
    setLoading(false);
  }

  async function handleApproval() {
    if (!selected) return;
    const normalized = approval.trim().toLowerCase();

    if (["موافق", "approved", "ok", "نعم", "yes"].includes(normalized)) {
      await doPost();
      return;
    }

    if (normalized) {
      await rewrite(normalized);
    }
  }

  async function rewrite(edits: string) {
    if (!selected) return;
    setLoading(true);
    const original =
      selected.type === "single"
        ? selected.content
        : selected.content.join("\n\n");
    const res = await fetch("/api/generate/rewrite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ original, edits }),
    });
    const data = await res.json();
    if (data.rewritten) {
      if (selected.type === "single") {
        setSelected({ type: "single", content: data.rewritten });
      } else {
        setSelected({
          type: "thread",
          content: (data.rewritten as string).split("\n---\n"),
        });
      }
    }
    setApproval("");
    setLoading(false);
  }

  async function doPost() {
    if (!selected) return;
    setPosting(true);
    await fetch("/api/post", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idea,
        content: selected.content,
        type: selected.type,
      }),
    });
    setPosted(true);
    setPosting(false);
    setApproval("");
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Content Studio</h1>
        <p className="text-gray-400 text-sm mt-1">
          Type your content idea and get 3 professional X-ready options.
        </p>
      </div>

      <div className="space-y-3">
        <textarea
          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 resize-none focus:outline-none focus:border-blue-500 transition-colors"
          rows={4}
          placeholder="What's your content idea? (any language)"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
        />
        <button
          onClick={generate}
          disabled={loading || !idea.trim()}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? "Generating…" : "Generate Options"}
        </button>
      </div>

      {options && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            Choose a format
          </h2>

          {[
            {
              label: "Single Tweet",
              content: options.single,
              type: "single" as const,
            },
            {
              label: "Short Thread (3 tweets)",
              content: options.shortThread,
              type: "thread" as const,
            },
            {
              label: "Long Thread (5 tweets)",
              content: options.longThread,
              type: "thread" as const,
            },
          ].map(({ label, content, type }) => {
            const isSelected =
              selected &&
              (type === "single"
                ? selected.type === "single" &&
                  selected.content === content
                : selected.type === "thread" &&
                  JSON.stringify(selected.content) ===
                    JSON.stringify(content));

            return (
              <div
                key={label}
                onClick={() =>
                  setSelected(
                    type === "single"
                      ? { type: "single", content: content as string }
                      : { type: "thread", content: content as string[] }
                  )
                }
                className={`border rounded-xl p-5 cursor-pointer transition-all ${
                  isSelected
                    ? "border-blue-500 bg-blue-950/30"
                    : "border-gray-700 bg-gray-900 hover:border-gray-500"
                }`}
              >
                <div className="text-xs font-semibold text-gray-400 mb-3">
                  {label}
                </div>
                {type === "single" ? (
                  <p className="text-gray-100 whitespace-pre-wrap">
                    {content as string}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {(content as string[]).map((tweet, i) => (
                      <div key={i} className="border-l-2 border-gray-600 pl-3">
                        <p className="text-gray-100 text-sm whitespace-pre-wrap">
                          {tweet}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selected && !posted && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 space-y-3">
          <p className="text-sm text-gray-400">
            Type{" "}
            <span className="text-white font-semibold">موافق</span> or{" "}
            <span className="text-white font-semibold">approved</span> to post,
            or describe your changes.
          </p>
          <div className="flex gap-3">
            <input
              className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="موافق / approved / your edits…"
              value={approval}
              onChange={(e) => setApproval(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleApproval()}
              disabled={posting || loading}
            />
            <button
              onClick={handleApproval}
              disabled={!approval.trim() || posting || loading}
              className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {posting ? "Posting…" : loading ? "Rewriting…" : "Submit"}
            </button>
          </div>
        </div>
      )}

      {posted && (
        <div className="bg-green-900/30 border border-green-700 rounded-xl p-5 text-green-300 text-sm font-medium">
          Posted to X successfully.
        </div>
      )}
    </div>
  );
}
