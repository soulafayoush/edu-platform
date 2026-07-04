/* ==================================================================
   ServiceResult — Unified fallback shield for all API services
   ────────────────────────────────────────────────────────────────
   Every service call returns a ServiceResult<T> instead of throwing.
   The frontend receives structured metadata about whether the call
   succeeded, fell back to mock data, or failed entirely.

   Design principles:
     1. Services NEVER throw for recoverable errors (auth, rate limit,
        timeout, network). They fall back to mock and report it.
     2. Only truly fatal errors (missing params, invalid state) throw.
     3. The route handler wraps the result into the HTTP response
        so the frontend can display styled error badges.
   ================================================================== */

/* ------------------------------------------------------------------
   Error classification — used by services to tag their failures
------------------------------------------------------------------ */

export type ErrorSeverity =
  | "auth"       // API key invalid / revoked (401, 403)
  | "rate_limit" // 429 — transient, will work later
  | "timeout"    // Upstream didn't respond in time
  | "network"    // DNS, connection reset, etc.
  | "server"     // 500-class from upstream
  | "parse"      // Response was not valid JSON / schema mismatch
  | "unknown";   // Catch-all

export interface ServiceError {
  /** Machine-readable severity tag */
  severity: ErrorSeverity;
  /** Human-readable message for logs */
  message: string;
  /** The provider that failed (e.g. "openai", "cloudinary") */
  provider: string;
  /** Original error message (for server logs only — never sent to client) */
  raw?: string;
}

/* ------------------------------------------------------------------
   ServiceResult — what every service returns
------------------------------------------------------------------ */

export interface ServiceResult<T> {
  /** The data (live or mock) — always populated on success */
  data: T;

  /** Execution mode */
  mode: "live" | "mock" | "fallback";

  /**
   * If mode === "fallback", this describes WHY the live call failed.
   * The frontend uses this to render a TechErrorBadge.
   * If mode === "live", this is null.
   */
  error: ServiceError | null;

  /** ISO timestamp of when this result was produced */
  timestamp: string;
}

/* ------------------------------------------------------------------
   Helpers — create results
------------------------------------------------------------------ */

/** Successful live API result */
export function liveResult<T>(data: T): ServiceResult<T> {
  return {
    data,
    mode: "live",
    error: null,
    timestamp: new Date().toISOString(),
  };
}

/** Mock result (no API key was configured) */
export function mockResult<T>(data: T): ServiceResult<T> {
  return {
    data,
    mode: "mock",
    error: null,
    timestamp: new Date().toISOString(),
  };
}

/** Fallback result (API key existed but the call failed) */
export function fallbackResult<T>(
  data: T,
  error: ServiceError
): ServiceResult<T> {
  return {
    data,
    mode: "fallback",
    error,
    timestamp: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------
   withMockFallback — wraps any async service call
   ────────────────────────────────────────────────────────────────
   1. If no API key is configured → calls mockFn directly (mode: "mock")
   2. If API key exists → tries liveFn
        a. On success → returns liveResult
        b. On failure → catches, logs, calls mockFn → returns fallbackResult
   ------------------------------------------------------------------ */

interface WithMockFallbackOptions<T> {
  /** Whether the live API is configured (from getProviderStatus) */
  isAvailable: boolean;
  /** The provider name for error tagging */
  provider: string;
  /** The live API call */
  liveFn: () => Promise<T>;
  /** The mock fallback */
  mockFn: () => Promise<T> | T;
}

export async function withMockFallback<T>(
  opts: WithMockFallbackOptions<T>
): Promise<ServiceResult<T>> {
  /* ── No API key → pure mock (demo mode) ── */
  if (!opts.isAvailable) {
    const data = await opts.mockFn();
    return mockResult(data);
  }

  /* ── API key exists → try live ── */
  try {
    const data = await opts.liveFn();
    return liveResult(data);
  } catch (err: unknown) {
    const serviceError = classifyError(err, opts.provider);
    console.error(
      `[fallback-shield] ${opts.provider} live call failed (${serviceError.severity}): ${serviceError.raw}`
    );

    /* ── Attempt mock recovery ── */
    try {
      const data = await opts.mockFn();
      return fallbackResult(data, serviceError);
    } catch (mockErr: unknown) {
      // Mock itself failed — this is truly unrecoverable
      const mockMsg = mockErr instanceof Error ? mockErr.message : "Mock fallback also failed";
      console.error(`[fallback-shield] Mock recovery failed: ${mockMsg}`);
      throw new Error(
        `Both live and mock calls failed for ${opts.provider}. ` +
        `Live: ${serviceError.message}. Mock: ${mockMsg}`
      );
    }
  }
}

/* ------------------------------------------------------------------
   classifyError — maps raw errors to ServiceError
   ────────────────────────────────────────────────────────────────
   Inspects the error message string for known patterns and
   produces a structured ServiceError with the correct severity.
   ------------------------------------------------------------------ */

export function classifyError(
  err: unknown,
  provider: string
): ServiceError {
  const raw = err instanceof Error ? err.message : String(err);

  if (
    raw.includes("401") ||
    raw.includes("403") ||
    raw.includes("authentication") ||
    raw.includes("auth") ||
    raw.includes("invalid api key") ||
    raw.includes("API key") ||
    raw.includes("Unauthorized") ||
    raw.includes("Forbidden")
  ) {
    return {
      severity: "auth",
      message: `${capitalize(provider)} API key is invalid or revoked. Using portfolio mock data instead.`,
      provider,
      raw,
    };
  }

  if (
    raw.includes("429") ||
    raw.includes("rate") ||
    raw.includes("Rate limit") ||
    raw.includes("too many requests")
  ) {
    return {
      severity: "rate_limit",
      message: `${capitalize(provider)} rate limit exceeded. Throttled to mock data — retry in 60s.`,
      provider,
      raw,
    };
  }

  if (
    raw.includes("timed out") ||
    raw.includes("ETIME") ||
    raw.includes("timeout") ||
    raw.includes("Timeout") ||
    raw.includes("abort") ||
    raw.includes("AbortError")
  ) {
    return {
      severity: "timeout",
      message: `${capitalize(provider)} did not respond in time. Using cached mock data.`,
      provider,
      raw,
    };
  }

  if (
    raw.includes("ENOTFOUND") ||
    raw.includes("ECONNRESET") ||
    raw.includes("ECONNREFUSED") ||
    raw.includes("fetch failed") ||
    raw.includes("NetworkError") ||
    raw.includes("network")
  ) {
    return {
      severity: "network",
      message: `Cannot reach ${capitalize(provider)} — network issue. Showing mock data.`,
      provider,
      raw,
    };
  }

  if (
    raw.includes("500") ||
    raw.includes("502") ||
    raw.includes("503") ||
    raw.includes("Internal Server Error") ||
    raw.includes("server error")
  ) {
    return {
      severity: "server",
      message: `${capitalize(provider)} server error. Fallback to mock data active.`,
      provider,
      raw,
    };
  }

  if (
    raw.includes("invalid JSON") ||
    raw.includes("schema mismatch") ||
    raw.includes("parse") ||
    raw.includes("JSON")
  ) {
    return {
      severity: "parse",
      message: `${capitalize(provider)} returned malformed data. Using mock content.`,
      provider,
      raw,
    };
  }

  return {
    severity: "unknown",
    message: `${capitalize(provider)} encountered an unexpected error. Mock fallback engaged.`,
    provider,
    raw,
  };
}

/* ------------------------------------------------------------------
   Utility
------------------------------------------------------------------ */

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}