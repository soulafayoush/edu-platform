/* ==================================================================
   Sparkline Chart (Pure CSS / SVG)
   ───────────────────────────────
   Renders a tiny area chart from an array of numbers.
   Cyberpunk theme: cyan stroke, translucent fill with subtle glow.
   Zero dependencies.
   ================================================================== */

"use client";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SparklineChartProps {
  data: number[];
  width?: number;
  height?: number;
  strokeColor?: string;
  fillColor?: string;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function buildPath(data: number[], w: number, h: number, padding = 2): string {
  if (data.length < 2) return "";
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = (w - padding * 2) / (data.length - 1);

  return data
    .map((v, i) => {
      const x = padding + i * stepX;
      const y = padding + (1 - (v - min) / range) * (h - padding * 2);
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

function buildAreaPath(data: number[], w: number, h: number, padding = 2): string {
  const line = buildPath(data, w, h, padding);
  if (!line) return "";
  const lastX = padding + (data.length - 1) * ((w - padding * 2) / (data.length - 1));
  return `${line} L ${lastX.toFixed(1)} ${h} L ${padding} ${h} Z`;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SparklineChart({
  data,
  width = 120,
  height = 36,
  strokeColor = "rgba(34, 211, 238, 0.9)",
  fillColor = "rgba(34, 211, 238, 0.08)",
  className = "",
}: SparklineChartProps) {
  if (data.length < 2) return null;

  const linePath = buildPath(data, width, height);
  const areaPath = buildAreaPath(data, width, height);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={className}
      fill="none"
    >
      {/* Glow filter */}
      <defs>
        <filter id={`glow-${className.replace(/\s/g, "")}`}>
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Area fill */}
      <path d={areaPath} fill={fillColor} />

      {/* Stroke */}
      <path
        d={linePath}
        stroke={strokeColor}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#glow-${className.replace(/\s/g, "")})`}
      />

      {/* End dot */}
      {data.length > 0 && (
        <circle
          cx={width - 2}
          cy={
            2 +
            (1 -
              (data[data.length - 1] - Math.min(...data)) /
                (Math.max(...data) - Math.min(...data) || 1)) *
              (height - 4)
          }
          r={2.5}
          fill={strokeColor}
          className="animate-pulse"
          style={{ animationDuration: "2s" }}
        />
      )}
    </svg>
  );
}