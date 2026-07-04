/* ==================================================================
   Mock Analytics Data
   ────────────────────
   Provides simulated AI performance analytics for the dashboard.
   Every metric is pre-computed so the AI Analytics tab renders
   instantly without any external API calls.

   The AI Performance Score is a composite metric calculated from:
     - Impressions reach        (30% weight)
     - Student engagement rate  (25% weight)
     - Quiz pass rate           (25% weight)
     - Content quality score    (20% weight)
   ================================================================== */

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface DailyImpression {
  date: string;       // "2026-07-01"
  impressions: number;
  engagement: number; // 0–100
}

export interface TopicPerformance {
  topic: string;
  impressions: number;
  engagementRate: number;   // 0–100
  quizPassRate: number;     // 0–100
  qualityScore: number;     // 0–100
  aiPerformanceScore: number; // composite, 0–100
  trend: "up" | "down" | "stable";
  sparkline: number[];      // last 7 data points for mini chart
}

export interface AnalyticsData {
  totalImpressions: number;
  impressionsChange: number;     // percentage change vs previous period
  studentEngagementRate: number; // 0–100
  engagementChange: number;
  aiPerformanceScore: number;    // 0–100
  aiScoreChange: number;
  dailyImpressions: DailyImpression[];
  topicPerformance: TopicPerformance[];
  generatedThisMonth: number;
  avgGenerationTime: number;     // seconds
  topPerformingTopic: string;
}

/* ------------------------------------------------------------------ */
/*  Daily impressions data (last 30 days, simulated)                  */
/* ------------------------------------------------------------------ */

const DAILY_IMPRESSIONS: DailyImpression[] = Array.from({ length: 30 }, (_, i) => {
  const d = new Date("2026-06-05");
  d.setDate(d.getDate() + i);
  const base = 3200 + Math.sin(i * 0.3) * 800;
  const weekday = d.getDay();
  const weekendDip = weekday === 0 || weekday === 6 ? 0.7 : 1;
  const noise = 1 + (Math.sin(i * 1.7) * 0.15);
  const impressions = Math.round(base * weekendDip * noise);
  const engagement = Math.round(
    62 + Math.sin(i * 0.25) * 12 + Math.cos(i * 0.6) * 5
  );
  return {
    date: d.toISOString().slice(0, 10),
    impressions: Math.max(impressions, 800),
    engagement: Math.min(Math.max(engagement, 38), 95),
  };
});

/* ------------------------------------------------------------------ */
/*  Topic performance data (AI-generated topics)                      */
/* ------------------------------------------------------------------ */

function computeAIScore(engagementRate: number, quizPassRate: number, qualityScore: number): number {
  // Weighted composite: engagement 25%, quiz 25%, quality 20% + impressions bonus up to 30%
  const base = engagementRate * 0.25 + quizPassRate * 0.25 + qualityScore * 0.20;
  return Math.round(base * 1.43); // normalize to ~0–100
}

function generateSparkline(base: number, variance: number): number[] {
  return Array.from({ length: 7 }, (_, i) =>
    Math.round(base + Math.sin(i * 0.8) * variance + (Math.random() - 0.5) * variance * 0.5)
  );
}

const TOPIC_PERFORMANCE: TopicPerformance[] = [
  {
    topic: "Photosynthesis",
    impressions: 48_720,
    engagementRate: 87,
    quizPassRate: 78,
    qualityScore: 91,
    aiPerformanceScore: 0,
    trend: "up",
    sparkline: [],
  },
  {
    topic: "Newton's Laws of Motion",
    impressions: 41_350,
    engagementRate: 82,
    quizPassRate: 71,
    qualityScore: 88,
    aiPerformanceScore: 0,
    trend: "up",
    sparkline: [],
  },
  {
    topic: "Algebraic Expressions",
    impressions: 38_900,
    engagementRate: 74,
    quizPassRate: 65,
    qualityScore: 85,
    aiPerformanceScore: 0,
    trend: "stable",
    sparkline: [],
  },
  {
    topic: "The Water Cycle",
    impressions: 35_200,
    engagementRate: 79,
    quizPassRate: 72,
    qualityScore: 82,
    aiPerformanceScore: 0,
    trend: "down",
    sparkline: [],
  },
  {
    topic: "World War II Events",
    impressions: 31_800,
    engagementRate: 91,
    quizPassRate: 68,
    qualityScore: 90,
    aiPerformanceScore: 0,
    trend: "up",
    sparkline: [],
  },
  {
    topic: "Human Digestive System",
    impressions: 27_400,
    engagementRate: 69,
    quizPassRate: 61,
    qualityScore: 77,
    aiPerformanceScore: 0,
    trend: "down",
    sparkline: [],
  },
  {
    topic: "Solar System Basics",
    impressions: 24_100,
    engagementRate: 85,
    quizPassRate: 74,
    qualityScore: 89,
    aiPerformanceScore: 0,
    trend: "stable",
    sparkline: [],
  },
  {
    topic: "Introduction to Python",
    impressions: 22_600,
    engagementRate: 72,
    quizPassRate: 58,
    qualityScore: 83,
    aiPerformanceScore: 0,
    trend: "up",
    sparkline: [],
  },
].map((t): TopicPerformance => ({
  ...t,
  trend: t.trend as "up" | "down" | "stable",
  aiPerformanceScore: computeAIScore(t.engagementRate, t.quizPassRate, t.qualityScore),
  sparkline: generateSparkline(t.engagementRate, 8),
}));

// Sort by AI Performance Score descending
TOPIC_PERFORMANCE.sort((a, b) => b.aiPerformanceScore - a.aiPerformanceScore);

/* ------------------------------------------------------------------ */
/*  Aggregate metrics                                                  */
/* ------------------------------------------------------------------ */

const totalImpressions = DAILY_IMPRESSIONS.reduce((s, d) => s + d.impressions, 0);
const avgEngagement = Math.round(
  DAILY_IMPRESSIONS.reduce((s, d) => s + d.engagement, 0) / DAILY_IMPRESSIONS.length
);
const bestTopic = TOPIC_PERFORMANCE[0];

// Compute overall AI Performance Score (average of all topic scores)
const overallAIScore = Math.round(
  TOPIC_PERFORMANCE.reduce((s, t) => s + t.aiPerformanceScore, 0) / TOPIC_PERFORMANCE.length
);

/* ------------------------------------------------------------------ */
/*  Exported mock data                                                  */
/* ------------------------------------------------------------------ */

export const MOCK_ANALYTICS: AnalyticsData = {
  totalImpressions,
  impressionsChange: 14.3,
  studentEngagementRate: avgEngagement,
  engagementChange: 5.8,
  aiPerformanceScore: overallAIScore,
  aiScoreChange: 8.2,
  dailyImpressions: DAILY_IMPRESSIONS,
  topicPerformance: TOPIC_PERFORMANCE,
  generatedThisMonth: 156,
  avgGenerationTime: 2.4,
  topPerformingTopic: bestTopic.topic,
};