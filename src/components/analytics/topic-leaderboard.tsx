/* ==================================================================
   Topic Leaderboard
   ─────────────────
   A ranked table of AI-generated topics, sorted by their composite
   AI Performance Score. Each row features:
     - Rank badge (top 3 glow gold/silver/bronze)
     - Topic name
     - Mini sparkline
     - Engagement / Quiz / Quality progress bars
     - AI Score with neon ring
     - Trend arrow
   Cyberpunk dark theme.
   ================================================================== */

"use client";

import { TrendingUp, TrendingDown, Minus, Trophy } from "lucide-react";
import type { TopicPerformance } from "@/lib/mock-analytics";
import SparklineChart from "./sparkline-chart";
import NeonProgressBar from "./neon-progress-bar";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface TopicLeaderboardProps {
  topics: TopicPerformance[];
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getRankStyle(rank: number) {
  if (rank === 1)
    return "bg-amber-500/20 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]";
  if (rank === 2)
    return "bg-slate-400/15 text-slate-300 border-slate-400/30";
  if (rank === 3)
    return "bg-orange-500/15 text-orange-400 border-orange-500/30";
  return "bg-slate-800/50 text-slate-500 border-slate-700/40";
}

function getTrendIcon(trend: "up" | "down" | "stable") {
  if (trend === "up") return <TrendingUp size={13} className="text-emerald-400" />;
  if (trend === "down") return <TrendingDown size={13} className="text-red-400" />;
  return <Minus size={13} className="text-slate-500" />;
}

function getScoreColor(score: number): { bar: string; glow: string; text: string } {
  if (score >= 75) return { bar: "bg-cyan-400", glow: "shadow-[0_0_10px_rgba(34,211,238,0.5)]", text: "text-cyan-400" };
  if (score >= 60) return { bar: "bg-violet-400", glow: "shadow-[0_0_10px_rgba(167,139,250,0.4)]", text: "text-violet-400" };
  if (score >= 45) return { bar: "bg-amber-400", glow: "shadow-[0_0_10px_rgba(251,191,36,0.3)]", text: "text-amber-400" };
  return { bar: "bg-red-400", glow: "shadow-[0_0_8px_rgba(248,113,113,0.3)]", text: "text-red-400" };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function TopicLeaderboard({ topics, className = "" }: TopicLeaderboardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-900/80 backdrop-blur-sm ${className}`}
    >
      {/* Top accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      {/* Header */}
      <div className="border-b border-slate-700/50 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Trophy size={16} className="text-cyan-400" />
          <h3 className="text-[14px] font-semibold text-white">AI Topic Performance</h3>
        </div>
        <p className="mt-1 text-[12px] text-slate-500">
          Ranked by composite AI Performance Score — engagement, quiz pass rate, and content quality
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px]">
          {/* Head */}
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3 text-left">#</th>
              <th className="px-3 py-3 text-left">Topic</th>
              <th className="px-3 py-3 text-left">Impressions</th>
              <th className="px-3 py-3 text-left w-[100px]">Trend</th>
              <th className="px-3 py-3 text-left">Engagement</th>
              <th className="px-3 py-3 text-left">Quiz Pass</th>
              <th className="px-3 py-3 text-left">Quality</th>
              <th className="px-5 py-3 text-right">AI Score</th>
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-slate-800/60">
            {topics.map((topic, idx) => {
              const rank = idx + 1;
              const colors = getScoreColor(topic.aiPerformanceScore);

              return (
                <tr
                  key={topic.topic}
                  className="group transition-colors duration-150 hover:bg-slate-800/40"
                >
                  {/* Rank */}
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md border text-[11px] font-bold ${getRankStyle(rank)}`}
                    >
                      {rank}
                    </span>
                  </td>

                  {/* Topic */}
                  <td className="px-3 py-3.5">
                    <p className="text-[13px] font-medium text-white">{topic.topic}</p>
                  </td>

                  {/* Impressions */}
                  <td className="px-3 py-3.5 font-mono text-[12.5px] text-slate-300">
                    {topic.impressions.toLocaleString()}
                  </td>

                  {/* Trend sparkline */}
                  <td className="px-3 py-3.5">
                    <SparklineChart
                      data={topic.sparkline}
                      width={90}
                      height={28}
                      strokeColor={
                        topic.trend === "up"
                          ? "rgba(52,211,153,0.8)"
                          : topic.trend === "down"
                            ? "rgba(248,113,113,0.8)"
                            : "rgba(148,163,184,0.5)"
                      }
                      fillColor={
                        topic.trend === "up"
                          ? "rgba(52,211,153,0.06)"
                          : topic.trend === "down"
                            ? "rgba(248,113,113,0.06)"
                            : "rgba(148,163,184,0.03)"
                      }
                    />
                  </td>

                  {/* Engagement */}
                  <td className="px-3 py-3.5 w-[130px]">
                    <NeonProgressBar
                      value={topic.engagementRate}
                      height={5}
                      showLabel={false}
                      colorClass={
                        topic.engagementRate >= 80 ? "bg-cyan-400" : topic.engagementRate >= 65 ? "bg-violet-400" : "bg-amber-400"
                      }
                      glowClass={
                        topic.engagementRate >= 80
                          ? "shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                          : "shadow-none"
                      }
                    />
                    <p className="mt-1 font-mono text-[10.5px] text-slate-500">{topic.engagementRate}%</p>
                  </td>

                  {/* Quiz Pass */}
                  <td className="px-3 py-3.5 w-[130px]">
                    <NeonProgressBar
                      value={topic.quizPassRate}
                      height={5}
                      showLabel={false}
                      colorClass={
                        topic.quizPassRate >= 75 ? "bg-emerald-400" : topic.quizPassRate >= 60 ? "bg-amber-400" : "bg-red-400"
                      }
                      glowClass={
                        topic.quizPassRate >= 75
                          ? "shadow-[0_0_8px_rgba(52,211,153,0.4)]"
                          : "shadow-none"
                      }
                    />
                    <p className="mt-1 font-mono text-[10.5px] text-slate-500">{topic.quizPassRate}%</p>
                  </td>

                  {/* Quality */}
                  <td className="px-3 py-3.5 w-[130px]">
                    <NeonProgressBar
                      value={topic.qualityScore}
                      height={5}
                      showLabel={false}
                      colorClass={
                        topic.qualityScore >= 85 ? "bg-cyan-400" : topic.qualityScore >= 70 ? "bg-violet-400" : "bg-amber-400"
                      }
                      glowClass={
                        topic.qualityScore >= 85
                          ? "shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                          : "shadow-none"
                      }
                    />
                    <p className="mt-1 font-mono text-[10.5px] text-slate-500">{topic.qualityScore}%</p>
                  </td>

                  {/* AI Score */}
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {getTrendIcon(topic.trend)}
                      <span className={`font-mono text-[14px] font-bold ${colors.text}`}>
                        {topic.aiPerformanceScore}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer note */}
      <div className="border-t border-slate-800/60 px-5 py-3">
        <p className="text-[11px] text-slate-600">
          AI Performance Score = (Engagement x 0.25) + (Quiz Pass Rate x 0.25) + (Content Quality x 0.20) + Impressions Bonus (up to 30%)
        </p>
      </div>
    </div>
  );
}