import { riskLabel, sentimentLabel } from "@/lib/analysis";
import { formatMoney, formatPercent, formatPlainNumber } from "@/lib/metrics";

interface OverviewPanelProps {
  annualReturn: number;
  currentPrice: number;
  currency: string;
  marketCap: number | null;
  maxDrawdown: number;
  peRatio: number | null;
  sector: string;
  volatility: number;
}

export default function OverviewPanel({
  annualReturn,
  currentPrice,
  currency,
  marketCap,
  maxDrawdown,
  peRatio,
  sector,
  volatility
}: OverviewPanelProps) {
  const items = [
    { label: "Sector", value: sector || "Unknown" },
    { label: "Market Cap", value: formatMoney(marketCap, currency) },
    { label: "PE Ratio", value: formatPlainNumber(peRatio) },
    { label: "Current Price", value: formatMoney(currentPrice, currency) },
    { label: "Trend", value: sentimentLabel(annualReturn) },
    { label: "Risk", value: riskLabel(volatility, maxDrawdown) }
  ];

  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Market Snapshot</h2>
          <p className="mt-1 text-sm text-terminal-muted">One-year signal pack for fast reading.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          Live View
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-3" key={item.label}>
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">{item.label}</p>
            <p className="mt-2 text-base font-semibold text-terminal-text">{item.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Annual Return</p>
          <p className={`mt-2 text-base font-semibold ${annualReturn >= 0 ? "text-terminal-accent" : "text-terminal-danger"}`}>
            {formatPercent(annualReturn)}
          </p>
        </div>
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Volatility</p>
          <p className="mt-2 text-base font-semibold text-terminal-text">{formatPercent(volatility)}</p>
        </div>
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Max Drawdown</p>
          <p className="mt-2 text-base font-semibold text-terminal-danger">{formatPercent(maxDrawdown)}</p>
        </div>
      </div>
    </section>
  );
}
