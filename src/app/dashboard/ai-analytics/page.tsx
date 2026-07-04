"use client";

import { useState, useEffect } from "react";
import MetricCard from "@/components/analytics/metric-card";
import ImpressionsChart from "@/components/analytics/impressions-chart";
import AIBreakdownBars from "@/components/analytics/ai-breakdown-bars";
import GenerationStats from "@/components/analytics/generation-stats";
import AIScoreRing from "@/components/analytics/ai-score-ring";
import TopicLeaderboard from "@/components/analytics/topic-leaderboard";
import { MOCK_ANALYTICS } from "@/lib/mock-analytics";
import { BarChart3, Eye, Users, Zap, FileText } from "lucide-react";

export default function AIAnalyticsPage() {
  const [data] = useState(MOCK_ANALYTICS);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">
            AI Performance Analytics
          </h1>
          <p className="text-slate-400 text-sm">
            Track how AI-generated content is performing across all topics
          </p>
        </div>
      </div>

      {/* Row 1: Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Impressions"
          value={data.totalImpressions}
          formattedValue={data.totalImpressions.toLocaleString()}
          change={data.impressionsChange}
          trend={(data.impressionsChange > 0 ? "up" : "down") as "up" | "down"}
          icon={<Eye size={20} />}
        />
        <MetricCard
          label="Engagement Rate"
          value={data.studentEngagementRate}
          suffix="%"
          change={data.engagementChange}
          trend={(data.engagementChange > 0 ? "up" : "down") as "up" | "down"}
          icon={<Users size={20} />}
        />
        <MetricCard
          label="AI Score"
          value={data.aiPerformanceScore}
          change={data.aiScoreChange}
          trend={(data.aiScoreChange > 0 ? "up" : "down") as "up" | "down"}
          icon={<Zap size={20} />}
        />
        <MetricCard
          label="Generated"
          value={data.generatedThisMonth}
          change={0}
          trend="up"
          icon={<FileText size={20} />}
        />
      </div>

      {/* Row 2: AI Score Ring + Impressions Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <AIScoreRing
            score={data.aiPerformanceScore}
            change={data.aiScoreChange}
          />
        </div>
        <div className="lg:col-span-2">
          <ImpressionsChart data={data.dailyImpressions} />
        </div>
      </div>

      {/* Row 3: Generation Stats + AI Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GenerationStats
          generatedThisMonth={data.generatedThisMonth}
          avgGenerationTime={data.avgGenerationTime}
        />
        <AIBreakdownBars />
      </div>

      {/* Row 4: Topic Leaderboard */}
      <TopicLeaderboard topics={data.topicPerformance} />
    </div>
  );
}