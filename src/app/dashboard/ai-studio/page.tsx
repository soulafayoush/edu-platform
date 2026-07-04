"use client";

import { useState } from "react";
import LessonContent from "@/components/lesson/lesson-content";
import type { AIContent } from "@/server/validations/generate-text.validation";
import { Sparkles, Code2, HelpCircle, Loader2 } from "lucide-react";

export default function AIStudioPage() {
  const [topic, setTopic] = useState("");
  const [includeCode, setIncludeCode] = useState(false);
  const [quizCount, setQuizCount] = useState(3);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<AIContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setContent(null);

    try {
      const response = await fetch("/api/generate-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          authorId: "demo_user_admin",
          includeCode,
          quizCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to generate content");
      }

      setContent(data.post.content);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
          <Sparkles className="w-6 h-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">AI Studio</h1>
          <p className="text-slate-400 text-sm">
            Generate educational content powered by AI
          </p>
        </div>
      </div>

      {/* Generation Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 space-y-6"
      >
        {/* Topic Input */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Lesson Topic
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a lesson topic..."
            disabled={loading}
            className="w-full px-4 py-3 rounded-lg bg-slate-950 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all disabled:opacity-50"
          />
        </div>

        {/* Options Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Include Code Toggle */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Options
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={includeCode}
                  onChange={(e) => setIncludeCode(e.target.checked)}
                  disabled={loading}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 rounded-full peer-checked:bg-cyan-500 transition-colors" />
                <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
              </div>
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                <span className="text-sm text-slate-300">
                  Include Code Examples
                </span>
              </div>
            </label>
          </div>

          {/* Quiz Count */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              <span className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-slate-400" />
                Quiz Questions
              </span>
            </label>
            <input
              type="number"
              min={0}
              max={10}
              value={quizCount}
              onChange={(e) =>
                setQuizCount(Math.min(10, Math.max(0, Number(e.target.value))))
              }
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all disabled:opacity-50"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !topic.trim()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate with AI
            </>
          )}
        </button>
      </form>

      {/* Loading Skeleton */}
      {loading && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-4 bg-slate-800 rounded animate-pulse"
              style={{ width: `${75 - i * 12}%` }}
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-red-500/50 bg-red-500/10 p-6">
          <p className="text-red-400 font-medium">Generation Failed</p>
          <p className="text-red-300/70 text-sm mt-1">{error}</p>
        </div>
      )}

      {/* Generated Content */}
      {content && !loading && (
        <LessonContent content={content} topic={topic} />
      )}
    </div>
  );
}