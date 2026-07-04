/* ==================================================================
   useServiceResult — React hook for consuming API responses with
   fallback-shield metadata
   ────────────────────────────────────────────────────────────────
   Wraps fetch calls to our API endpoints and returns:
     - data: the actual payload (content, imageUrl, etc.)
     - meta: FallbackMeta (mode + error info for TechErrorBadge)
     - isLoading, isError states
   ================================================================== */

"use client";

import { useState, useCallback } from "react";
import type { FallbackMeta } from "@/components/ui/tech-error-badge";

/* ------------------------------------------------------------------
   Types
------------------------------------------------------------------ */

interface ApiResponse<T> {
  success: boolean;
  error?: string;
  meta?: FallbackMeta;
  [key: string]: unknown;
}

interface UseServiceResultReturn<T> {
  /** The main data payload (e.g. post, imageUrl) */
  data: T | null;
  /** Fallback metadata for TechErrorBadge */
  meta: FallbackMeta | null;
  /** General error message (only when success: false) */
  errorMessage: string | null;
  isLoading: boolean;
  isError: boolean;
  /** Trigger the API call manually */
  execute: (overrideBody?: Record<string, unknown>) => Promise<T | null>;
  /** Reset to initial state */
  reset: () => void;
}

/* ------------------------------------------------------------------
   Hook
------------------------------------------------------------------ */

export function useServiceResult<T = unknown>(
  apiPath: string,
  /** The key inside the JSON response that holds the main data */
  dataKey: string
): UseServiceResultReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [meta, setMeta] = useState<FallbackMeta | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  const execute = useCallback(
    async (overrideBody?: Record<string, unknown>): Promise<T | null> => {
      setIsLoading(true);
      setIsError(false);
      setErrorMessage(null);

      try {
        const res = await fetch(apiPath, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: overrideBody ? JSON.stringify(overrideBody) : undefined,
        });

        const json = (await res.json()) as ApiResponse<T>;

        if (!json.success) {
          // Even on failure, the response might carry fallback meta
          if (json.meta) setMeta(json.meta);
          setErrorMessage(json.error || "Request failed.");
          setIsError(true);
          setIsLoading(false);
          return null;
        }

        // Success path
        const payload = json[dataKey] as T | undefined;
        setData(payload ?? null);

        // Always capture meta — TechErrorBadge reads this
        if (json.meta) {
          setMeta(json.meta);
        } else {
          setMeta({ mode: "live" });
        }

        setIsLoading(false);
        return payload ?? null;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Network error.";
        setErrorMessage(msg);
        setIsError(true);
        setIsLoading(false);
        return null;
      }
    },
    [apiPath, dataKey]
  );

  const reset = useCallback(() => {
    setData(null);
    setMeta(null);
    setErrorMessage(null);
    setIsLoading(false);
    setIsError(false);
  }, []);

  return {
    data,
    meta,
    errorMessage,
    isLoading,
    isError,
    execute,
    reset,
  };
}

/* ------------------------------------------------------------------
   Convenience: unwrap meta from a raw API response object
   Useful when you already have the JSON and just need to extract
   the meta for the badge.
------------------------------------------------------------------ */

export function extractMeta(response: Record<string, unknown>): FallbackMeta {
  const raw = response.meta as FallbackMeta | undefined;
  if (!raw) return { mode: "live" };
  return raw;
}