"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Sparkles, Layers, ShieldCheck, BarChart3, Terminal, X, GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={20} /> },
  { label: "AI Studio", href: "/dashboard/ai-studio", icon: <Sparkles size={20} /> },
  { label: "Media Deck", href: "/dashboard/media-deck", icon: <Layers size={20} /> },
  { label: "Code Review", href: "/dashboard/code-review", icon: <ShieldCheck size={20} /> },
  { label: "Analytics", href: "/dashboard/ai-analytics", icon: <BarChart3 size={20} /> },
  { label: "Q&A Terminal", href: "/dashboard/qa-terminal", icon: <Terminal size={20} /> },
];

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside className={cn(
        "fixed top-0 left-0 z-50 flex h-screen w-64 flex-col border-r border-slate-800/80 bg-slate-950/95 backdrop-blur-md transition-transform duration-300 lg:static lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/20" style={{ boxShadow: "0 0 12px rgba(34,211,238,0.1)" }}>
              <GraduationCap size={18} className="text-cyan-400" />
            </div>
            <div>
              <span className="text-[14px] font-bold tracking-tight text-white">EduControl</span>
              <span className="block text-[9px] font-mono text-cyan-500/60 tracking-widest uppercase -mt-0.5">AI Platform</span>
            </div>
          </Link>
          <button onClick={onClose} className="rounded-md p-1 text-slate-500 hover:bg-slate-800 lg:hidden"><X size={20} /></button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {NAV.map((item) => {
              const isActive = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link href={item.href} onClick={onClose} className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                    isActive
                      ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.08)]"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent"
                  )}>
                    <span className={isActive ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300"}>{item.icon}</span>
                    {item.label}
                    {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.5)]" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-800/80 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500/10 text-[12px] font-bold text-cyan-400 border border-cyan-500/20">AI</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-slate-200">Demo Admin</p>
              <p className="truncate text-[11px] text-slate-500 font-mono">admin@eduplatform.com</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}