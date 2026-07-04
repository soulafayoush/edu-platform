"use client";

import { useState } from "react";
import MediaDeck from "@/components/media/media-deck";
import { getMockImageUrl, MOCK_VIDEO_URL } from "@/lib/mock-data";
import { Layers, Loader2 } from "lucide-react";

const QUICK_TOPICS = [
  "Photosynthesis",
  "Newton's Laws",
  "Algebra",
  "Water Cycle",
  "WW2",
];

export default function MediaDeckPage() {
  const [topic, setTopic] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (selectedTopic?: string) => {
    const targetTopic = selectedTopic || topic;
    if (!targetTopic.trim()) return;

    setLoading(true);
    setImageUrl(null);
    setVideoUrl(null);

    let generatedImageUrl: string | null = null;
    let generatedVideoUrl: string | null = null;

    // Try to generate image
    try {
      const imageRes = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          textSummary: targetTopic,
          folder: "edu-post",
        }),
      });
      const imageData = await imageRes.json();
      if (imageRes.ok && imageData.url) {
        generatedImageUrl = imageData.url;
      }
    } catch {
      generatedImageUrl = getMockImageUrl(targetTopic);
    }

    // Try to generate video
    try {
      const videoRes = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scriptText: targetTopic,
          targetDurationSec: 30,
        }),
      });
      const videoData = await videoRes.json();
      if (videoRes.ok && videoData.url) {
        generatedVideoUrl = videoData.url;
      }
    } catch {
      generatedVideoUrl = MOCK_VIDEO_URL;
    }

    setImageUrl(generatedImageUrl);
    setVideoUrl(generatedVideoUrl);
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
          <Layers className="w-6 h-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Media Deck</h1>
          <p className="text-slate-400 text-sm">
            Generate AI-powered images and videos for your lessons
          </p>
        </div>
      </div>

      {/* Topic Input */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
        <label className="block text-sm font-medium text-slate-300">
          Topic for Media Generation
        </label>
        <div className="flex gap-3">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a topic..."
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-lg bg-slate-950 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all disabled:opacity-50"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleGenerate();
              }
            }}
          />
          <button
            type="button"
            onClick={() => handleGenerate()}
            disabled={loading || !topic.trim()}
            className="px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Layers className="w-5 h-5" />
            )}
            Generate
          </button>
        </div>

        {/* Quick-pick pills */}
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-slate-500 self-center mr-1">
            Quick pick:
          </span>
          {QUICK_TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTopic(t);
                handleGenerate(t);
              }}
              disabled={loading}
              className="px-3 py-1 rounded-full text-xs font-medium border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-slate-400 text-sm">
            Generating media for &ldquo;{topic || "..."}&rdquo;...
          </p>
        </div>
      )}

      {/* Media Deck Result */}
      {imageUrl && videoUrl && !loading && (
        <MediaDeck
          imageUrl={imageUrl}
          videoUrl={videoUrl}
          topic={topic}
          onRegenerate={() => handleGenerate()}
        />
      )}
    </div>
  );
}