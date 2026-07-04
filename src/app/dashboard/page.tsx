"use client";

import { StatsGrid, QuickActions } from "@/components/dashboard/stats-grid";
import PendingContentTable from "@/components/dashboard/pending-content-table";
import { Zap } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Welcome Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
            <Zap className="w-6 h-6 text-cyan-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">
            Welcome back,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-200">
              Admin
            </span>
          </h1>
        </div>
        <p className="text-slate-400 text-sm ml-14">
          Here&apos;s what&apos;s happening with your educational content today.
        </p>
      </div>

      {/* Stats Grid */}
      <StatsGrid />

      {/* Quick Actions */}
      <QuickActions />

      {/* Pending Content Table */}
      <PendingContentTable />
    </div>
  );
}