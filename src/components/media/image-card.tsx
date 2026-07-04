"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ZoomIn,
  Download,
  ExternalLink,
  ImageIcon,
  Maximize2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import MediaSkeleton, { MediaSkeletonStyles } from "./media-skeleton";

/* ==================================================================
   ImageCard — Instagram-Style Graphic Container
   ───────────────────────────────────────────────
   A 4:3 / 1:1 image preview wrapped in a thin slate frame
   with hover controls and a fullscreen lightbox.
   ================================================================== */

interface ImageCardProps {
  /** The hosted image URL */
  src: string | null | undefined;
  /** Alt / topic description */
  alt?: string;
  /** Loading state */
  loading?: boolean;
  /** Aspect ratio preset */
  aspect?: "square" | "landscape";
  /** Frame label (shown in the header bar) */
  label?: string;
  className?: string;
}

export default function ImageCard({
  src,
  alt = "Generated lesson graphic",
  loading = false,
  aspect = "landscape",
  label = "Graphic Output",
  className,
}: ImageCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  const isReady = src && !loading && !isError;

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
      >
        {/* ── Header bar ── */}
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/40 px-3.5 py-2">
          <div className="flex items-center gap-2">
            <ImageIcon size={13} className="text-cyan-500/60" />
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              {label}
            </span>
          </div>

          {isReady && (
            <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <button
                onClick={() => setLightbox(true)}
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-800 hover:text-cyan-400"
                title="Expand"
              >
                <Maximize2 size={13} />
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
              <a
                href={src}
                download
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-800 hover:text-cyan-400"
                title="Download"
              >
                <Download size={13} />
              </a>
            </div>
          )}
        </div>

        {/* ── Image area ── */}
        <div
          className={cn(
            "relative bg-slate-900/50",
            aspect === "square" ? "aspect-square" : "aspect-[4/3]"
          )}
        >
          {/* Loading skeleton */}
          {(loading || (!isLoaded && !isError)) && src && (
            <MediaSkeleton variant="image" message="AI Agent rendering media modules.." />
          )}

          {/* Loading skeleton (no URL yet) */}
          {loading && !src && (
            <MediaSkeleton variant="image" message="AI Agent rendering media modules.." />
          )}

          {/* Error state */}
          {isError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/80">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-800/50">
                <ImageIcon size={20} className="text-slate-600" />
              </div>
              <div className="text-center">
                <p className="text-[12px] font-medium text-slate-400">Image unavailable</p>
                <p className="mt-0.5 text-[11px] text-slate-600">Generation may have failed</p>
              </div>
            </div>
          )}

          {/* No URL, not loading */}
          {!src && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800/60 bg-slate-900/40">
                <ImageIcon size={20} className="text-slate-700" />
              </div>
              <p className="text-[12px] text-slate-600">No image generated yet</p>
            </div>
          )}

          {/* The image */}
          {src && !loading && !isError && (
            <Image
              src={src}
              alt={alt}
              fill
              className={cn(
                "object-cover transition-opacity duration-500",
                isLoaded ? "opacity-100" : "opacity-0"
              )}
              onLoad={() => setIsLoaded(true)}
              onError={() => setIsError(true)}
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized={src.includes("picsum.photos")}
            />
          )}

          {/* Hover zoom overlay (when loaded) */}
          {isReady && isLoaded && (
            <div
              className={cn(
                "absolute inset-0 flex items-center justify-center",
                "bg-black/0 opacity-0 transition-all duration-300",
                "group-hover:bg-black/20 group-hover:opacity-100",
                "cursor-pointer"
              )}
              onClick={() => setLightbox(true)}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 backdrop-blur-sm transition-transform duration-200 group-hover:scale-110">
                <ZoomIn size={18} className="text-white" />
              </div>
            </div>
          )}

          {/* Bottom gradient info bar (when loaded) */}
          {isReady && isLoaded && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent px-4 pb-3 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <p className="text-[11px] font-medium text-white/70 truncate">{alt}</p>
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
              {isReady ? "Ready" : loading ? "Generating" : "Empty"}
            </span>
          </div>
          {src && !loading && (
            <span className="text-[10px] font-mono text-slate-600 truncate max-w-[180px]">
              {src.split("/").pop()?.split("?")[0] || "image"}
            </span>
          )}
        </div>
      </div>

      {/* ── Lightbox ── */}
      {lightbox && src && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 md:p-8"
          onClick={() => setLightbox(false)}
        >
          {/* Close button */}
          <button
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/60 bg-slate-900/80 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X size={18} />
          </button>

          {/* Image */}
          <div
            className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-lg border border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={src}
              alt={alt}
              width={1200}
              height={800}
              className="max-h-[90vh] w-auto object-contain"
              unoptimized={src.includes("picsum.photos")}
            />
          </div>
        </div>
      )}
    </>
  );
}