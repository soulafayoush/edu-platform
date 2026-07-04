"use client";
import { Menu, Bell, Search } from "lucide-react";

export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden" aria-label="Menu">
          <Menu size={20} />
        </button>
        <h1 className="text-[15px] font-semibold tracking-tight text-white">AI EduControl</h1>
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="text-[11px] font-mono text-emerald-400/60 hidden sm:inline">DEMO MODE</span>
      </div>
      <div className="flex items-center gap-2">
        <button className="hidden items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-1.5 text-[12px] text-slate-500 sm:flex hover:border-slate-700">
          <Search size={14} /><span>Search...</span>
          <kbd className="ml-3 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-500 font-mono">Ctrl+K</kbd>
        </button>
        <button className="relative rounded-lg p-2 text-slate-400 hover:bg-slate-800">
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cyan-400 ring-2 ring-slate-950" />
        </button>
      </div>
    </header>
  );
}