import { formatPercent, formatPlainNumber } from "@/lib/metrics";
import type { StockOverview } from "@/types/stock";

const comparisonRows = [
  { key: "annualReturn", label: "1Y Return", format: "percent", lowerIsBetter: false },
  { key: "volatility", label: "Volatility", format: "percent", lowerIsBetter: true },
  { key: "maxDrawdown", label: "Max Drawdown", format: "percent", lowerIsBetter: true },
  { key: "peRatio", label: "PE Ratio", format: "number", lowerIsBetter: true },
  { key: "forwardPe", label: "Forward PE", format: "number", lowerIsBetter: true },
  { key: "pegRatio", label: "PEG Ratio", format: "number", lowerIsBetter: true },
  { key: "beta", label: "Beta", format: "number", lowerIsBetter: true },
  { key: "marketCap", label: "Market Cap", format: "number", lowerIsBetter: false },
] as const;

function formatMetric(value: number | null, format: "percent" | "number") {
  if (value === null) {
    return "N/A";
  }

  return format === "percent" ? formatPercent(value) : formatPlainNumber(value);
}

function cellTone(leftValue: number | null, rightValue: number | null, lowerIsBetter: boolean, side: "left" | "right") {
  if (leftValue === null || rightValue === null) {
    return "text-terminal-text";
  }

  if (Math.abs(leftValue - rightValue) <= Math.max(Math.abs(leftValue), Math.abs(rightValue), 1) * 0.03) {
    return "text-terminal-text";
  }

  const leftWins = lowerIsBetter ? leftValue < rightValue : leftValue > rightValue;
  const winner = leftWins ? "left" : "right";
  return winner === side ? "text-terminal-accent" : "text-terminal-danger";
}

export default function ComparisonMetricsTable({ left, right }: { left: StockOverview; right: StockOverview }) {
  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Metric Comparison</h2>
          <p className="mt-1 text-sm text-terminal-muted">Line-by-line comparison across valuation, risk, and scale.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          Side by Side
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border border-terminal-border">
          <thead className="bg-[#08111f] text-left">
            <tr>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Metric</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">{left.symbol}</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">{right.symbol}</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row) => {
              const leftValue = left[row.key];
              const rightValue = right[row.key];
              return (
                <tr className="bg-[#07111f]" key={row.key}>
                  <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">{row.label}</td>
                  <td className={`border-t border-terminal-border px-4 py-3 text-sm font-semibold ${cellTone(leftValue, rightValue, row.lowerIsBetter, "left")}`}>
                    {formatMetric(leftValue, row.format)}
                  </td>
                  <td className={`border-t border-terminal-border px-4 py-3 text-sm font-semibold ${cellTone(leftValue, rightValue, row.lowerIsBetter, "right")}`}>
                    {formatMetric(rightValue, row.format)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
