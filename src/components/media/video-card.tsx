"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ExternalLink,
  RotateCcw,
  VideoIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import MediaSkeleton, { MediaSkeletonStyles } from "./media-skeleton";

/* ==================================================================
   VideoCard — Vertical Reels-Style Player
   ─────────────────────────────────────────
   A 9:16 aspect-ratio video player with custom controls,
   progress scrubber, and a thin slate frame. Designed to mimic
   the Instagram Reels / TikTok vertical format.
   ================================================================== */

interface VideoCardProps {
  /** The hosted MP4 URL */
  src: string | null | undefined;
  /** Loading state */
  loading?: boolean;
  /** Frame label */
  label?: string;
  className?: string;
}

export default function VideoCard({
  src,
  loading = false,
  label = "Reel Output",
  className,
}: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [showControls, setShowControls] = useState(true);

  const isReady = src && !loading && !isError;

  /* ── Auto-hide controls after 3s of inactivity ── */
  const hideTimer = useRef<ReturnType<typeof setTimeout>>();

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  }, [isPlaying]);

  /* ── Progress tracking ── */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTimeUpdate = () => {
      const pct = video.duration ? (video.currentTime / video.duration) * 100 : 0;
      setProgress(pct);
      setCurrentTime(video.currentTime);
    };

    const onLoadedMetadata = () => {
      setDuration(video.duration);
      setIsLoaded(true);
    };

    const onEnded = () => {
      setIsPlaying(false);
      setShowControls(true);
    };

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("ended", onEnded);

    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("ended", onEnded);
    };
  }, [src]);

  /* ── Controls ── */
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
      resetHideTimer();
    } else {
      video.pause();
      setIsPlaying(false);
      setShowControls(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    }
  }, [resetHideTimer]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(!isMuted);
  }, [isMuted]);

  const restart = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {});
    setIsPlaying(true);
    resetHideTimer();
  }, [resetHideTimer]);

  /* ── Scrub on click ── */
  const handleScrub = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const bar = progressRef.current;
      const video = videoRef.current;
      if (!bar || !video || !duration) return;

      const rect = bar.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      video.currentTime = pct * duration;
    },
    [duration]
  );

  /* ── Format time ── */
  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <>
      <MediaSkeletonStyles />

      <div
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-lg",
          "border border-slate-800 bg-slate-950",
          "transition-shadow duration-300 hover:shadow-[0_0_30px_rgba(34,211,238,0.06)]",
          className
        )}
        onMouseMove={resetHideTimer}
        onMouseLeave={() => isPlaying && setShowControls(false)}
      >
        {/* ── Header bar ── */}
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/40 px-3.5 py-2">
          <div className="flex items-center gap-2">
            <VideoIcon size={13} className="text-cyan-500/60" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              {label}
            </span>
          </div>

          {isReady && (
            <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <button
                onClick={restart}
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-800 hover:text-cyan-400"
                title="Restart"
              >
                <RotateCcw size={13} />
              </button>
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-800 hover:text-cyan-400"
                title="Open in new tab"
              >
                <ExternalLink size={13} />
              </a>
            </div>
          )}
        </div>

        {/* ── Video area (9:16 vertical) ── */}
        <div
          ref={containerRef}
          className="relative aspect-[9/16] bg-slate-900/50 cursor-pointer"
          onClick={isReady ? togglePlay : undefined}
        >
          {/* Loading skeleton */}
          {(loading || (!isLoaded && !isError)) && src && (
            <MediaSkeleton variant="video" message="AI Agent rendering media modules.." />
          )}

          {loading && !src && (
            <MediaSkeleton variant="video" message="AI Agent rendering media modules.." />
          )}

          {/* Error state */}
          {isError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/80">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-800/50">
                <VideoIcon size={20} className="text-slate-600" />
              </div>
              <div className="text-center">
                <p className="text-[12px] font-medium text-slate-400">Video unavailable</p>
                <p className="mt-0.5 text-[11px] text-slate-600">Rendering may have failed</p>
              </div>
            </div>
          )}

          {/* No URL, not loading */}
          {!src && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800/60 bg-slate-900/40">
                <VideoIcon size={20} className="text-slate-700" />
              </div>
              <p className="text-[12px] text-slate-600">No video generated yet</p>
            </div>
          )}

          {/* The video element */}
          {src && !loading && !isError && (
            <video
              ref={videoRef}
              src={src}
              muted={isMuted}
              playsInline
              loop
              className="absolute inset-0 h-full w-full object-cover"
              onCanPlay={() => setIsLoaded(true)}
              onError={() => setIsError(true)}
            />
          )}

          {/* ── Play/Pause overlay (center) ── */}
          {isReady && isLoaded && (
            <div
              className={cn(
                "absolute inset-0 flex items-center justify-center",
                "transition-opacity duration-300",
                showControls ? "opacity-100" : "opacity-0"
              )}
            >
              {!isPlaying && (
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full
                    border border-white/20 bg-black/40 backdrop-blur-sm
                    transition-transform duration-200 hover:scale-110"
                  style={{
                    boxShadow: "0 0 30px rgba(0,0,0,0.4), 0 0 15px rgba(34,211,238,0.1)",
                  }}
                >
                  <Play size={24} className="text-white ml-0.5" fill="white" />
                </div>
              )}
            </div>
          )}

          {/* ── Bottom controls bar ── */}
          {isReady && isLoaded && (
            <div
              className={cn(
                "absolute bottom-0 left-0 right-0 transition-opacity duration-300",
                showControls ? "opacity-100" : "opacity-0"
              )}
            >
              {/* Gradient backdrop */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

              <div className="relative px-3 pb-3 pt-8">
                {/* ── Progress bar ── */}
                <div
                  ref={progressRef}
                  className="group/progress mb-2.5 h-1 w-full cursor-pointer rounded-full bg-white/15 transition-all hover:h-1.5"
                  onClick={handleScrub}
                >
                  {/* Buffer / track */}
                  <div className="relative h-full w-full rounded-full">
                    {/* Played progress */}
                    <div
                      className="absolute left-0 top-0 h-full rounded-full bg-cyan-400 transition-[width] duration-100"
                      style={{ width: `${progress}%` }}
                    />
                    {/* Scrubber head */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-cyan-400 opacity-0 transition-opacity group-hover/progress:opacity-100"
                      style={{
                        left: `calc(${progress}% - 6px)`,
                        boxShadow: "0 0 8px rgba(34,211,238,0.5)",
                      }}
                    />
                  </div>
                </div>

                {/* ── Control buttons row ── */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      {isPlaying ? <Pause size={16} /> : <Play size={16} fill="white" className="ml-0.5" />}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleMute(); }}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                    </button>
                  </div>

                  <span className="text-[11px] font-mono text-white/50 tabular-nums">
                    {fmt(currentTime)} / {fmt(duration)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer status bar ── */}
        <div className="flex items-center justify-between border-t border-slate-800/80 px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isReady
                  ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.5)]"
                  : loading
                  ? "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.5)] animate-pulse"
                  : "bg-slate-700"
              )}
            />
            <span className="text-[11px] text-slate-500">
              {isReady ? "Ready" : loading ? "Rendering" : "Empty"}
            </span>
          </div>
          {duration > 0 && (
            <span className="text-[10px] font-mono text-slate-600">
              9:16 {fmt(duration)}
            </span>
          )}
        </div>
      </div>
    </>
  );
}