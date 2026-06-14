import { NextRequest, NextResponse } from "next/server";
import { errorResponse, getMarketData, jsonResponse } from "@/lib/marketDataRuntime";

const SYMBOL_PATTERN = /^[A-Z0-9.-]{1,15}$/;

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol")?.trim().toUpperCase();

  if (!symbol) {
    return NextResponse.json({ error: "Symbol is required." }, { status: 400 });
  }

  if (!SYMBOL_PATTERN.test(symbol)) {
    return NextResponse.json({ error: "Invalid symbol format." }, { status: 400 });
  }

  try {
    const result = await getMarketData(request, {
      cacheKey: `analyze:${symbol}`,
      cacheTtlMs: 1000 * 60 * 10,
      staleTtlMs: 1000 * 60 * 60,
      timeoutMs: 1000 * 25,
      vercelPath: "/api/python/analyze",
      pythonScript: "analyze_stock.py",
      pythonArgs: [symbol],
      query: { symbol },
    });

    return jsonResponse(result.payload, result.status, "warning" in result ? result.warning : undefined);
  } catch (error) {
    return errorResponse(error);
  }
}
