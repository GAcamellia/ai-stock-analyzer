import { headers } from "next/headers";
import AppModeNav from "@/components/AppModeNav";
import AnalysisReport from "@/components/AnalysisReport";
import BacktestComparisonTable from "@/components/BacktestComparisonTable";
import BacktestPanel from "@/components/BacktestPanel";
import ComparisonMetricsTable from "@/components/ComparisonMetricsTable";
import ComparisonScorecard from "@/components/ComparisonScorecard";
import ComparisonSearchBar from "@/components/ComparisonSearchBar";
import DataStatusBanner from "@/components/DataStatusBanner";
import PerformancePanel from "@/components/PerformancePanel";
import PriceChart from "@/components/PriceChart";
import RiskRatingPanel from "@/components/RiskRatingPanel";
import SectionNav from "@/components/SectionNav";
import ValuationPanel from "@/components/ValuationPanel";
import { formatPercent } from "@/lib/metrics";
import type { StockComparisonResponse } from "@/types/stock";

async function getComparison(left: string, right: string): Promise<{ data: StockComparisonResponse; warning: string | null }> {
  const headerStore = await headers();
  const host = headerStore.get("host") ?? "localhost:3000";
  const forwardedProto = headerStore.get("x-forwarded-proto");
  const protocol = forwardedProto ?? (process.env.NODE_ENV === "development" ? "http" : "https");
  const baseUrl = `${protocol}://${host}`;
  const response = await fetch(
    `${baseUrl}/api/compare?left=${encodeURIComponent(left)}&right=${encodeURIComponent(right)}`,
    {
      cache: "no-store",
      signal: AbortSignal.timeout(1000 * 35),
    }
  ).catch((error: unknown) => {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("The comparison request took too long. Please retry in a moment.");
    }

    throw error;
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Unable to load stock comparison.");
  }

  return {
    data: (await response.json()) as StockComparisonResponse,
    warning: response.headers.get("x-data-warning"),
  };
}

export default async function ComparePage({
  params,
}: {
  params: Promise<{ left: string; right: string }>;
}) {
  const { left, right } = await params;
  const { data: comparison, warning } = await getComparison(left, right);
  const leftStock = comparison.left;
  const rightStock = comparison.right;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <AppModeNav
        items={[
          { href: "/", label: "Home", hint: "Return to workspace entry." },
          { href: "/portfolio", label: "Portfolio", hint: "Open the beginner portfolio workflow." },
          { href: `/analyze/${encodeURIComponent(leftStock.overview.symbol)}`, label: "Analyze", hint: `Open ${leftStock.overview.symbol} single-name view.` },
          {
            href: `/compare/${encodeURIComponent(leftStock.overview.symbol)}/${encodeURIComponent(rightStock.overview.symbol)}`,
            label: "Compare",
            hint: `${leftStock.overview.symbol} vs ${rightStock.overview.symbol}.`,
            active: true,
          },
        ]}
      />

      <section className="rounded-[28px] border border-terminal-border/80 bg-[#060c18]/80 px-5 py-7 shadow-glow sm:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-terminal-accent">Stock Comparison</p>
            <h1 className="mt-2 text-3xl font-semibold text-terminal-text sm:text-4xl">
              {leftStock.overview.symbol} vs {rightStock.overview.symbol}
            </h1>
            <p className="mt-3 max-w-4xl text-sm leading-7 text-terminal-muted">{comparison.summary}</p>
          </div>
          <div className="grid gap-2 text-xs uppercase tracking-[0.16em] text-terminal-muted">
            <span className="rounded-full border border-terminal-border px-3 py-1">
              {leftStock.overview.symbol}: {formatPercent(leftStock.overview.annualReturn)}
            </span>
            <span className="rounded-full border border-terminal-border px-3 py-1">
              {rightStock.overview.symbol}: {formatPercent(rightStock.overview.annualReturn)}
            </span>
          </div>
        </div>
        <div className="mt-5">
          <ComparisonSearchBar initialLeft={leftStock.overview.symbol} initialRight={rightStock.overview.symbol} />
        </div>
      </section>

      {warning ? <DataStatusBanner message={warning} /> : null}

      <div className="grid gap-6 xl:grid-cols-[220px_minmax(0,1fr)]">
        <SectionNav
          items={[
            { href: "#scorecard", label: "Scorecard" },
            { href: "#performance", label: "Performance" },
            { href: "#quant", label: "Strategy View" },
            { href: "#risk", label: "Risk" },
            { href: "#valuation", label: "Valuation" },
            { href: "#charts", label: "Charts" },
            { href: "#report", label: "Reports" },
          ]}
          title="On This Page"
        />

        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-4" id="scorecard">
            <ComparisonScorecard left={leftStock.overview} right={rightStock.overview} sections={comparison.sections} />
            <ComparisonMetricsTable left={leftStock.overview} right={rightStock.overview} />
          </section>

          <section className="flex flex-col gap-4" id="performance">
            <BacktestComparisonTable
              leftBacktest={leftStock.backtest}
              leftSymbol={leftStock.overview.symbol}
              rightBacktest={rightStock.backtest}
              rightSymbol={rightStock.overview.symbol}
            />
            <div className="grid gap-4 xl:grid-cols-2">
              <PerformancePanel performance={leftStock.performance} />
              <PerformancePanel performance={rightStock.performance} />
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-2" id="quant">
            <BacktestPanel backtest={leftStock.backtest} />
            <BacktestPanel backtest={rightStock.backtest} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2" id="risk">
            <RiskRatingPanel risk={leftStock.risk} />
            <RiskRatingPanel risk={rightStock.risk} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2" id="valuation">
            <ValuationPanel valuation={leftStock.valuation} />
            <ValuationPanel valuation={rightStock.valuation} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2" id="charts">
            <PriceChart currency={leftStock.overview.currency} data={leftStock.priceHistory} />
            <PriceChart currency={rightStock.overview.currency} data={rightStock.priceHistory} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2" id="report">
            <AnalysisReport
              companyName={leftStock.overview.companyName}
              report={leftStock.report}
              summary={leftStock.summary}
              symbol={leftStock.overview.symbol}
            />
            <AnalysisReport
              companyName={rightStock.overview.companyName}
              report={rightStock.report}
              summary={rightStock.summary}
              symbol={rightStock.overview.symbol}
            />
          </section>
        </div>
      </div>
    </main>
  );
}
