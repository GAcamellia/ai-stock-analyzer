import AllocationPanel from "@/components/AllocationPanel";
import AppModeNav from "@/components/AppModeNav";
import { headers } from "next/headers";
import AnalysisReport from "@/components/AnalysisReport";
import BacktestPanel from "@/components/BacktestPanel";
import DataStatusBanner from "@/components/DataStatusBanner";
import DrawdownChart from "@/components/DrawdownChart";
import EtfProfilePanel from "@/components/EtfProfilePanel";
import HoldingsTable from "@/components/HoldingsTable";
import MetricsCard from "@/components/MetricsCard";
import OverviewPanel from "@/components/OverviewPanel";
import PeerComparisonTable from "@/components/PeerComparisonTable";
import PerformancePanel from "@/components/PerformancePanel";
import PortfolioRecommendationPanel from "@/components/PortfolioRecommendationPanel";
import PriceChart from "@/components/PriceChart";
import RangeMeter from "@/components/RangeMeter";
import RiskRatingPanel from "@/components/RiskRatingPanel";
import SearchBar from "@/components/SearchBar";
import SectionNav from "@/components/SectionNav";
import ValuationPanel from "@/components/ValuationPanel";
import { sentimentLabel } from "@/lib/analysis";
import { formatMoney, formatPercent, formatPlainNumber } from "@/lib/metrics";
import type { StockAnalysisResponse } from "@/types/stock";

async function getAnalysis(symbol: string): Promise<{ data: StockAnalysisResponse; warning: string | null }> {
  const headerStore = await headers();
  const host = headerStore.get("host") ?? "localhost:3000";
  const forwardedProto = headerStore.get("x-forwarded-proto");
  const protocol = forwardedProto ?? (process.env.NODE_ENV === "development" ? "http" : "https");
  const baseUrl = `${protocol}://${host}`;
  const response = await fetch(`${baseUrl}/api/analyze?symbol=${encodeURIComponent(symbol)}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(1000 * 30),
  }).catch((error: unknown) => {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("The analysis request took too long. Please retry in a moment.");
    }

    throw error;
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Unable to load stock analysis.");
  }

  return {
    data: (await response.json()) as StockAnalysisResponse,
    warning: response.headers.get("x-data-warning"),
  };
}

export default async function AnalyzePage({
  params
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  const { data, warning } = await getAnalysis(symbol);
  const { overview } = data;
  const isEtf = overview.assetType === "etf";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <AppModeNav
        items={[
          { href: "/", label: "Home", hint: "Return to workspace entry." },
          { href: "/portfolio", label: "Portfolio", hint: "Open the beginner portfolio workflow." },
          { href: `/analyze/${encodeURIComponent(overview.symbol)}`, label: "Analyze", hint: `${overview.symbol} research view.`, active: true },
          { href: `/compare/${encodeURIComponent(overview.symbol)}/MSFT`, label: "Compare", hint: `Compare ${overview.symbol} with another stock.` },
        ]}
      />

      <section className="flex flex-col gap-4 rounded-[28px] border border-terminal-border/80 bg-[#060c18]/80 px-5 py-7 shadow-glow sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-terminal-accent">{overview.symbol}</p>
            <h1 className="mt-2 text-3xl font-semibold text-terminal-text sm:text-4xl">{overview.companyName}</h1>
            <p className="mt-2 text-sm text-terminal-muted">
              {overview.sector || "Sector unavailable"}
              {overview.industry ? ` / ${overview.industry}` : ""}
              {overview.requestedSymbol !== overview.symbol ? ` / normalized from ${overview.requestedSymbol}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.18em] text-terminal-muted">
            <span className="rounded-full border border-terminal-border px-3 py-1">
              {isEtf ? "ETF" : "Equity"}
            </span>
            <span className="rounded-full border border-terminal-border px-3 py-1">
              {sentimentLabel(overview.annualReturn)}
            </span>
            <span className="rounded-full border border-terminal-border px-3 py-1">
              {data.risk.rating} Risk
            </span>
          </div>
        </div>
        <SearchBar initialSymbol={overview.symbol} />
      </section>

      {warning ? <DataStatusBanner message={warning} /> : null}

      <div className="grid gap-6 xl:grid-cols-[220px_minmax(0,1fr)]">
        <SectionNav
          items={[
            { href: "#snapshot", label: "Market Snapshot" },
            { href: "#performance", label: "Performance" },
            { href: "#quant", label: "Quant" },
            { href: "#portfolio", label: isEtf ? "Portfolio Role" : "Portfolio Fit" },
            { href: "#fundamentals", label: isEtf ? "Fund View" : "Risk & Valuation" },
            { href: "#comparison", label: isEtf ? "Holdings & Allocation" : "Peer Comparison" },
            { href: "#charts", label: "Charts" },
            { href: "#report", label: "Report" },
          ]}
          title="On This Page"
        />

        <div className="flex flex-col gap-6">
          <section id="snapshot">
            <div className="metric-grid">
              <MetricsCard label="Current Price" value={formatMoney(overview.currentPrice, overview.currency)} />
              <MetricsCard
                label="Annual Return"
                tone={overview.annualReturn >= 0 ? "positive" : "negative"}
                value={formatPercent(overview.annualReturn)}
              />
              <MetricsCard
                label="Volatility"
                tone={overview.volatility > 0.3 ? "warning" : "default"}
                value={formatPercent(overview.volatility)}
              />
              <MetricsCard
                label="Max Drawdown"
                tone={Math.abs(overview.maxDrawdown) > 0.3 ? "negative" : "default"}
                value={formatPercent(overview.maxDrawdown)}
              />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-4">
              <MetricsCard label="52 Week High" value={formatMoney(overview.fiftyTwoWeekHigh, overview.currency)} />
              <MetricsCard label="52 Week Low" value={formatMoney(overview.fiftyTwoWeekLow, overview.currency)} />
              <MetricsCard label="Market Cap" value={formatMoney(overview.marketCap, overview.currency)} />
              <MetricsCard label="PE Ratio" value={formatPlainNumber(overview.peRatio)} />
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
              <OverviewPanel
                annualReturn={overview.annualReturn}
                currentPrice={overview.currentPrice}
                currency={overview.currency}
                marketCap={overview.marketCap}
                maxDrawdown={overview.maxDrawdown}
                peRatio={overview.peRatio}
                sector={overview.sector}
                volatility={overview.volatility}
              />
              <RangeMeter
                currentPrice={overview.currentPrice}
                currency={overview.currency}
                high={overview.fiftyTwoWeekHigh}
                low={overview.fiftyTwoWeekLow}
              />
            </div>
          </section>

          <section id="performance">
            <PerformancePanel performance={data.performance} />
          </section>

          <section id="quant">
            <BacktestPanel backtest={data.backtest} />
          </section>

          <section id="portfolio">
            <PortfolioRecommendationPanel portfolio={data.portfolio} />
          </section>

          <section id="fundamentals">
            {isEtf && data.etf ? (
              <div className="flex flex-col gap-4">
                <EtfProfilePanel etf={data.etf} />
                <section className="grid gap-4 xl:grid-cols-1">
                  <RiskRatingPanel risk={data.risk} />
                </section>
              </div>
            ) : (
              <section className="grid gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                <RiskRatingPanel risk={data.risk} />
                <ValuationPanel valuation={data.valuation} />
              </section>
            )}
          </section>

          <section id="comparison">
            {isEtf && data.etf ? (
              <div className="flex flex-col gap-4">
                <AllocationPanel assetClasses={data.etf.assetClasses} sectorWeightings={data.etf.sectorWeightings} />
                <HoldingsTable holdings={data.etf.topHoldings} />
              </div>
            ) : (
              <PeerComparisonTable currency={overview.currency} overview={overview} peers={data.peers} />
            )}
          </section>

          <section className="flex flex-col gap-4" id="charts">
            <PriceChart currency={overview.currency} data={data.priceHistory} />
            <DrawdownChart data={data.drawdownHistory} />
          </section>

          <section id="report">
            <AnalysisReport
              companyName={overview.companyName}
              report={data.report}
              summary={data.summary}
              symbol={overview.symbol}
            />
          </section>
        </div>
      </div>
    </main>
  );
}
