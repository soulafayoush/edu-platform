/* ==================================================================
   Generation Stats
   ─────────────────
   A compact panel showing AI generation volume and speed stats
   for the current month. Cyberpunk themed with monospace numbers.
   ================================================================== */

"use client";

interface GenStatsProps {
  generatedThisMonth: number;
  avgGenerationTime: number;
  className?: string;
}

export default function GenerationStats({
  generatedThisMonth,
  avgGenerationTime,
  className = "",
}: GenStatsProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/80 p-5 backdrop-blur-sm ${className}`}
    >
      {/* Top accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

      <h3 className="text-[14px] font-semibold text-white">Generation Stats</h3>
      <p className="mt-0.5 mb-5 text-[12px] text-slate-500">
        AI content factory output — this month
      </p>

      <div className="grid grid-cols-2 gap-4">
        {/* Lessons generated */}
        <div className="rounded-lg border border-slate-800 bg-slate-800/50 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Lessons Generated
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-400">
            {generatedThisMonth}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            +23 from last month
          </p>
        </div>

        {/* Avg generation time */}
        <div className="rounded-lg border border-slate-800 bg-slate-800/50 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Avg. Gen Time
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-cyan-400">
            {avgGenerationTime}
            <span className="ml-1 text-sm text-slate-500">sec</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            -0.3s improvement
          </p>
        </div>

        {/* Success rate */}
        <div className="rounded-lg border border-slate-800 bg-slate-800/50 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            API Success Rate
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-violet-400">
            98.7<span className="text-sm text-slate-500">%</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            2 failed / 156 total
          </p>
        </div>

        {/* Mock vs Live */}
        <div className="rounded-lg border border-slate-800 bg-slate-800/50 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Live API Calls
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-400">
            142<span className="text-sm text-slate-500">/156</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            14 served from mock
          </p>
        </div>
      </div>
    </div>
  );
}