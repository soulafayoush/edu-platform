"use client";
import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";

type PostStatus = "PENDING" | "APPROVED" | "SCHEDULED" | "PUBLISHED";

interface Item { id: string; lessonTopic: string; status: PostStatus; createdAt: string; authorName: string; }

const STATUS: Record<PostStatus, { bg: string; text: string; dot: string }> = {
  PENDING:   { bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" },
  APPROVED:  { bg: "bg-blue-500/10",   text: "text-blue-400",   dot: "bg-blue-400" },
  SCHEDULED: { bg: "bg-violet-500/10", text: "text-violet-400", dot: "bg-violet-400" },
  PUBLISHED: { bg: "bg-emerald-500/10",text: "text-emerald-400",dot: "bg-emerald-400" },
};

const DEFAULTS: Item[] = [
  { id: "1", lessonTopic: "Introduction to Photosynthesis", status: "PENDING", createdAt: "2026-07-03T08:30:00Z", authorName: "Dr. Sarah" },
  { id: "2", lessonTopic: "Newton's Laws of Motion", status: "APPROVED", createdAt: "2026-07-03T07:15:00Z", authorName: "Prof. Ali" },
  { id: "3", lessonTopic: "The Water Cycle Explained", status: "SCHEDULED", createdAt: "2026-07-02T14:00:00Z", authorName: "Ms. Layla" },
  { id: "4", lessonTopic: "World War II Key Events", status: "PENDING", createdAt: "2026-07-02T11:45:00Z", authorName: "Dr. Sarah" },
  { id: "5", lessonTopic: "Basics of Algebraic Expressions", status: "PUBLISHED", createdAt: "2026-07-01T16:20:00Z", authorName: "Prof. Ali" },
];

function timeAgo(iso: string) {
  const h = Math.floor((Date.now() - new Date(iso).getTime()) / 3600000);
  return h < 1 ? "Just now" : h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
}

export default function PendingContentTable() {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800/60 px-5 py-4">
        <div>
          <h2 className="text-[14px] font-semibold text-white">Recent Content</h2>
          <p className="mt-0.5 text-[12px] text-slate-500">{DEFAULTS.length} items</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b border-slate-800/40">
            <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Topic</th>
            <th className="hidden px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:table-cell">Author</th>
            <th className="hidden px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 md:table-cell">Created</th>
            <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Status</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-800/40">
            {DEFAULTS.map((item) => {
              const s = STATUS[item.status];
              return (
                <tr key={item.id} className="transition-colors hover:bg-slate-800/30">
                  <td className="px-5 py-3.5 text-[13px] font-medium text-slate-200">{item.lessonTopic}</td>
                  <td className="hidden px-5 py-3.5 text-[13px] text-slate-400 sm:table-cell">{item.authorName}</td>
                  <td className="hidden px-5 py-3.5 text-[12px] text-slate-500 font-mono md:table-cell">{timeAgo(item.createdAt)}</td>
                  <td className="px-5 py-3.5">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium capitalize", s.bg, s.text)}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
                      {item.status.toLowerCase()}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}