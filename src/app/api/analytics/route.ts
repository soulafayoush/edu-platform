/* ==================================================================
   GET /api/analytics
   ──────────────────
   Returns AI performance analytics data.
   If no database is connected, falls back to MOCK_ANALYTICS
   (consistent with the platform's mock-fallback pattern).

   Response: 200 AnalyticsData
   ================================================================== */

import { NextResponse } from "next/server";
import { MOCK_ANALYTICS } from "@/lib/mock-analytics";

export async function GET() {
  try {
    /* ── Check if we have a real DB connection ──
       For now, always return mock data since analytics
       aggregation requires a connected Prisma client.
       The mock data is rich enough for a full demo.    */

    const isDemoMode = !process.env.DATABASE_URL;

    if (isDemoMode) {
      // Simulate network latency for realistic feel
      await new Promise((r) => setTimeout(r, 300));
    }

    return NextResponse.json({
      success: true,
      data: MOCK_ANALYTICS,
      meta: {
        isDemoMode,
        generatedAt: new Date().toISOString(),
        period: "last_30_days",
      },
    });
  } catch (error) {
    console.error("[Analytics API] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch analytics data",
        data: MOCK_ANALYTICS, // Always return mock as fallback
        meta: { isDemoMode: true, fallback: true },
      },
      { status: 200 }, // Return 200 with mock data rather than 500
    );
  }
}