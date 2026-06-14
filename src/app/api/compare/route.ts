import { NextRequest, NextResponse } from "next/server";
import { errorResponse, getMarketData, jsonResponse } from "@/lib/marketDataRuntime";

const SYMBOL_PATTERN = /^[A-Z0-9.-]{1,15}$/;

export async function GET(request: NextRequest) {
  const left = request.nextUrl.searchParams.get("left")?.trim().toUpperCase();
  const right = request.nextUrl.searchParams.get("right")?.trim().toUpperCase();

  if (!left || !right) {
    return NextResponse.json({ error: "Both symbols are required." }, { status: 400 });
  }

  if (!SYMBOL_PATTERN.test(left) || !SYMBOL_PATTERN.test(right)) {
    return NextResponse.json({ error: "Invalid symbol format." }, { status: 400 });
  }

  try {
    const result = await getMarketData(request, {
      cacheKey: `compare:${left}:${right}`,
      cacheTtlMs: 1000 * 60 * 10,
      staleTtlMs: 1000 * 60 * 60,
      timeoutMs: 1000 * 30,
      vercelPath: "/api/python/compare",
      pythonScript: "compare_stocks.py",
      pythonArgs: [left, right],
      query: { left, right },
    });

    return jsonResponse(result.payload, result.status, "warning" in result ? result.warning : undefined);
  } catch (error) {
    return errorResponse(error);
  }
}
