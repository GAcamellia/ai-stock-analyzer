import { spawn } from "node:child_process";
import { access } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

type CacheEntry = {
  payload: string;
  expiresAt: number;
  staleUntil: number;
};

type CacheResult =
  | {
      payload: string;
      status: "fresh" | "miss";
    }
  | {
      payload: string;
      status: "stale-fallback";
      warning: string;
    };

type RuntimeRequestOptions = {
  cacheKey: string;
  cacheTtlMs: number;
  staleTtlMs: number;
  timeoutMs: number;
  vercelPath: string;
  pythonScript: string;
  pythonArgs: string[];
  query: Record<string, string>;
};

const responseCache = new Map<string, CacheEntry>();
const PYTHON_HOME = path.join(process.cwd(), "work", "yfinance-home");
const DEFAULT_ERROR_STATUS = 500;

class MarketDataError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: "timeout" | "not_found" | "validation" | "upstream" | "internal"
  ) {
    super(message);
  }
}

function getFreshCache(cacheKey: string) {
  const entry = responseCache.get(cacheKey);
  if (!entry) {
    return null;
  }

  if (entry.expiresAt > Date.now()) {
    return entry;
  }

  return null;
}

function getStaleCache(cacheKey: string) {
  const entry = responseCache.get(cacheKey);
  if (!entry) {
    return null;
  }

  if (entry.staleUntil > Date.now()) {
    return entry;
  }

  responseCache.delete(cacheKey);
  return null;
}

function rememberCache(cacheKey: string, payload: string, cacheTtlMs: number, staleTtlMs: number) {
  const now = Date.now();
  responseCache.set(cacheKey, {
    payload,
    expiresAt: now + cacheTtlMs,
    staleUntil: now + staleTtlMs,
  });
}

function buildErrorMessage(message: string) {
  if (message.includes("No historical data found")) {
    return new MarketDataError("No historical data was found for this symbol. Try another ticker.", 404, "not_found");
  }

  if (message.includes("timed out")) {
    return new MarketDataError(
      "The market data request timed out. Data providers can be slow for some symbols, so please retry in a moment.",
      504,
      "timeout"
    );
  }

  if (message.includes("Python analysis script is missing") || message.includes("Python comparison script is missing")) {
    return new MarketDataError("The local analysis engine is unavailable right now.", 500, "internal");
  }

  if (message.includes("Python function request failed")) {
    return new MarketDataError("The remote analysis service returned an unexpected response.", 502, "upstream");
  }

  return new MarketDataError(
    "We could not retrieve fresh market data right now. Please retry shortly.",
    DEFAULT_ERROR_STATUS,
    "upstream"
  );
}

function normalizeError(error: unknown) {
  if (error instanceof MarketDataError) {
    return error;
  }

  const message = error instanceof Error ? error.message : "Unknown market data error.";
  return buildErrorMessage(message);
}

async function runLocalPython(scriptName: string, args: string[], timeoutMs: number) {
  const scriptPath = path.join(process.cwd(), "scripts", scriptName);
  await access(scriptPath).catch(() => {
    throw new MarketDataError(`Python ${scriptName.includes("compare") ? "comparison" : "analysis"} script is missing.`, 500, "internal");
  });

  return new Promise<string>((resolve, reject) => {
    const child = spawn("python", [scriptPath, ...args], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        HOME: PYTHON_HOME,
        USERPROFILE: PYTHON_HOME,
      },
    });

    let stdout = "";
    let stderr = "";
    let didTimeout = false;
    const timer = setTimeout(() => {
      didTimeout = true;
      child.kill();
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on("close", (code) => {
      clearTimeout(timer);

      if (didTimeout) {
        reject(new MarketDataError(`Python process timed out after ${timeoutMs}ms.`, 504, "timeout"));
        return;
      }

      if (code !== 0) {
        reject(new Error(stderr || `Python process exited with code ${code}`));
        return;
      }

      resolve(stdout);
    });
  });
}

async function runRemotePython(request: NextRequest, vercelPath: string, query: Record<string, string>, timeoutMs: number) {
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  const host = request.headers.get("host") ?? process.env.VERCEL_URL;

  if (!host) {
    throw new MarketDataError("Unable to resolve deployment host.", 500, "internal");
  }

  const searchParams = new URLSearchParams(query);
  const response = await fetch(`${forwardedProto}://${host}${vercelPath}?${searchParams.toString()}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  }).catch((error: unknown) => {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new MarketDataError(`Remote request timed out after ${timeoutMs}ms.`, 504, "timeout");
    }

    throw error;
  });

  const payload = (await response.json().catch(() => null)) as { error?: string } | null;

  if (!response.ok) {
    throw new Error(payload?.error ?? "Python function request failed.");
  }

  return JSON.stringify(payload);
}

export async function getMarketData(request: NextRequest, options: RuntimeRequestOptions): Promise<CacheResult> {
  const freshEntry = getFreshCache(options.cacheKey);
  if (freshEntry) {
    return {
      payload: freshEntry.payload,
      status: "fresh",
    };
  }

  try {
    const payload = process.env.VERCEL
      ? await runRemotePython(request, options.vercelPath, options.query, options.timeoutMs)
      : await runLocalPython(options.pythonScript, options.pythonArgs, options.timeoutMs);

    rememberCache(options.cacheKey, payload, options.cacheTtlMs, options.staleTtlMs);
    return {
      payload,
      status: "miss",
    };
  } catch (error) {
    const staleEntry = getStaleCache(options.cacheKey);
    if (staleEntry) {
      return {
        payload: staleEntry.payload,
        status: "stale-fallback",
        warning: "Showing a recent cached snapshot because fresh market data is temporarily unavailable.",
      };
    }

    throw normalizeError(error);
  }
}

export function jsonResponse(rawPayload: string, status: CacheResult["status"], warning?: string) {
  const headers = new Headers({
    "Cache-Control": "s-maxage=600, stale-while-revalidate=3600",
    "X-Data-Status": status,
  });

  if (warning) {
    headers.set("X-Data-Warning", warning);
  }

  return NextResponse.json(JSON.parse(rawPayload), { headers });
}

export function errorResponse(error: unknown) {
  const normalized = normalizeError(error);
  return NextResponse.json(
    {
      error: normalized.message,
      code: normalized.code,
    },
    { status: normalized.status }
  );
}
