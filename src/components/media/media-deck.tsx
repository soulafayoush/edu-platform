"use client";

import ImageCard from "./image-card";
import VideoCard from "./video-card";
import { cn } from "@/lib/utils";
import { Layers, RefreshCw } from "lucide-react";

/* ==================================================================
   MediaDeck — Multi-Media Command Center
   ─────────────────────────────────────────
   Side-by-side layout that holds the image and video cards in a
   unified "command deck" frame. The image takes the left slot
   (4:3 landscape / 1:1 square) and the video takes the right slot
   (9:16 vertical Reels format).

   On mobile, they stack vertically with the image on top.
   ================================================================== */

interface MediaDeckProps {
  /** Image URL from Cloudinary / mock */
  imageUrl: string | null | undefined;
  /** Video URL from Shotstack / mock */
  videoUrl: string | null | undefined;
  /** Topic for alt text */
  topic?: string;
  /** Loading states (independent per media type) */
  imageLoading?: boolean;
  videoLoading?: boolean;
  /** Header title */
  title?: string;
  /** Callback to regenerate media */
  onRegenerate?: () => void;
  className?: string;
}

export default function MediaDeck({
  imageUrl,
  videoUrl,
  topic,
  imageLoading = false,
  videoLoading = false,
  title = "Media Command Deck",
  onRegenerate,
  className,
}: MediaDeckProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-800 bg-slate-950 overflow-hidden",
        "shadow-2xl shadow-black/40",
        className
      )}
    >
      {/* ── Deck header ── */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/30 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{
              background: "linear-gradient(135deg, rgba(34,211,238,0.1), rgba(139,92,246,0.1))",
              boxShadow: "inset 0 0 12px rgba(34,211,238,0.05)",
            }}
          >
            <Layers size={15} className="text-cyan-400/80" />
          </div>
          <div>
            <h3 className="text-[13.5px] font-semibold tracking-tight text-slate-200">
              {title}
            </h3>
            {topic && (
              <p className="mt-0.5 text-[11.5px] text-slate-500 truncate max-w-xs">
                {topic}
              </p>
            )}
          </div>
        </div>

        {onRegenerate && (
          <button
            onClick={onRegenerate}
            className="
              flex items-center gap-1.5 rounded-lg border border-slate-700/60
              bg-slate-800/40 px-3 py-1.5 text-[12px] font-medium text-slate-400
              transition-all duration-200
              hover:border-cyan-500/30 hover:bg-cyan-500/5 hover:text-cyan-400
              hover:shadow-[0_0_15px_rgba(34,211,238,0.06)]
              active:scale-[0.97]
            "
          >
            <RefreshCw size={13} />
            Regenerate
          </button>
        )}
      </div>

      {/* ── Side-by-side media area ── */}
      <div className="p-4 md:p-5">
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          {/* ── LEFT: Image Card (Instagram) ── */}
          <div className="w-full md:w-[55%] shrink-0">
            <ImageCard
              src={imageUrl}
              alt={topic ? `${topic} — AI generated graphic` : undefined}
              loading={imageLoading}
              aspect="landscape"
              label="Instagram Graphic"
            />
          </div>

          {/* ── RIGHT: Video Card (Reels) ── */}
          <div className="w-full md:w-[45%]">
            <VideoCard
              src={videoUrl}
              loading={videoLoading}
              label="Vertical Reel"
            />
          </div>
        </div>
      </div>

      {/* ── Deck footer ── */}
      <div className="flex items-center justify-between border-t border-slate-800/80 px-5 py-2.5">
        <div className="flex items-center gap-4">
          <StatusDot
            label="Image"
            active={!!imageUrl && !imageLoading}
            loading={imageLoading}
          />
          <StatusDot
            label="Video"
            active={!!videoUrl && !videoLoading}
            loading={videoLoading}
          />
        </div>
        <span className="text-[10px] font-mono text-slate-600 tracking-wide">
          MEDIA DECK v1.0
        </span>
      </div>
    </div>
  );
}

/* ── Status dot helper ── */

function StatusDot({
  label,
  active,
  loading,
}: {
  label: string;
  active: boolean;
  loading: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full transition-colors",
          active
            ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.5)]"
            : loading
            ? "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.5)] animate-pulse"
            : "bg-slate-700"
        )}
      />
      <span className="text-[11px] text-slate-500">{label}</span>
    </div>
  );
}