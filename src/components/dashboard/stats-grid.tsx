"use client";
import { FileText, Clock, CalendarCheck, TrendingUp, Sparkles, BarChart3 } from "lucide-react";
import Link from "next/link";

const STATS = [
  { label: "Total Posts", value: "1,248", change: "+12.5%", trend: "up", icon: <FileText size={20} />, accent: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" },
  { label: "Pending", value: "37", change: "+4", trend: "up", icon: <Clock size={20} />, accent: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  { label: "Scheduled", value: "89", change: "-3", trend: "down", icon: <CalendarCheck size={20} />, accent: "bg-violet-500/10 text-violet-400 border-violet-500/20" },
  { label: "Published", value: "1,122", change: "+9.1%", trend: "up", icon: <TrendingUp size={20} />, accent: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
];

export function StatsGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {STATS.map((s) => (
        <div key={s.label} className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 backdrop-blur-sm transition-all hover:border-slate-700/80 hover:shadow-[0_0_20px_rgba(0,0,0,0.3)]">
          <div className="flex items-start justify-between">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg border ${s.accent}`}>{s.icon}</div>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${s.trend === "up" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>{s.change}</span>
          </div>
          <p className="mt-4 text-2xl font-bold text-white">{s.value}</p>
          <p className="mt-1 text-[12px] text-slate-500">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

export function QuickActions() {
  const actions = [
    { href: "/dashboard/ai-studio", icon: <Sparkles size={18} />, label: "AI Studio", desc: "Generate lessons with AI", color: "cyan" },
    { href: "/dashboard/media-deck", icon: <CalendarCheck size={18} />, label: "Media Deck", desc: "Create social media graphics", color: "violet" },
    { href: "/dashboard/ai-analytics", icon: <BarChart3 size={18} />, label: "Analytics", desc: "Performance insights", color: "emerald" },
  ];
  const colorMap: Record<string, string> = {
    cyan: "border-cyan-500/20 bg-cyan-500/5 hover:border-cyan-500/30 hover:shadow-[0_0_20px_rgba(34,211,238,0.06)]",
    violet: "border-violet-500/20 bg-violet-500/5 hover:border-violet-500/30 hover:shadow-[0_0_20px_rgba(139,92,246,0.06)]",
    emerald: "border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/30 hover:shadow-[0_0_20px_rgba(16,185,129,0.06)]",
  };
  const iconMap: Record<string, string> = {
    cyan: "text-cyan-400 bg-cyan-500/10",
    violet: "text-violet-400 bg-violet-500/10",
    emerald: "text-emerald-400 bg-emerald-500/10",
  };
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {actions.map((a) => (
        <Link key={a.href} href={a.href} className={`group flex items-center gap-4 rounded-xl border p-5 text-left transition-all ${colorMap[a.color]}`}>
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${iconMap[a.color]}`}>{a.icon}</div>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-white">{a.label}</p>
            <p className="mt-0.5 text-[12px] text-slate-500">{a.desc}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}