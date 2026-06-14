import { formatPercent, formatPlainNumber } from "@/lib/metrics";
import type { ValuationProfile } from "@/types/stock";

function valuationTone(rating: string) {
  if (rating === "Rich") {
    return "text-terminal-danger border-terminal-danger/30 bg-terminal-danger/10";
  }

  if (rating === "Discounted") {
    return "text-terminal-accent border-terminal-accent/30 bg-terminal-accent/10";
  }

  return "text-terminal-text border-terminal-border bg-[#07111f]";
}

export default function ValuationPanel({ valuation }: { valuation: ValuationProfile }) {
  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Valuation Analysis</h2>
          <p className="mt-1 text-sm text-terminal-muted">PE, forward PE, and growth-adjusted multiples versus the current comparable set.</p>
        </div>
        <div className={`rounded-2xl border px-4 py-3 ${valuationTone(valuation.rating)}`}>
          <p className="text-xs uppercase tracking-[0.18em]">Valuation</p>
          <p className="mt-2 text-2xl font-semibold">{valuation.rating}</p>
        </div>
      </div>
      <p className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4 text-sm leading-6 text-terminal-text">
        {valuation.summary}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {valuation.metrics.map((metric) => {
          let signalLabel = "Limited";
          let signalClass = "border-terminal-border bg-[#07111f] text-terminal-muted";

          if (metric.premiumPct !== null) {
            if (metric.premiumPct > 0.15) {
              signalLabel = "Premium";
              signalClass = "border-terminal-danger/30 bg-terminal-danger/10 text-terminal-danger";
            } else if (metric.premiumPct < -0.15) {
              signalLabel = "Discount";
              signalClass = "border-terminal-accent/30 bg-terminal-accent/10 text-terminal-accent";
            } else {
              signalLabel = "In Range";
              signalClass = "border-terminal-border bg-[#07111f] text-terminal-text";
            }
          }

          return (
            <div className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.16em] ${signalClass}`} key={metric.label}>
              {metric.label}: {signalLabel}
            </div>
          );
        })}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border border-terminal-border">
          <thead className="bg-[#08111f] text-left">
            <tr>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Metric</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Company</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Peer Avg</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Premium</th>
            </tr>
          </thead>
          <tbody>
            {valuation.metrics.map((metric) => (
              <tr className="bg-[#07111f]" key={metric.label}>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">{metric.label}</td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {formatPlainNumber(metric.companyValue)}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {formatPlainNumber(metric.peerAverage)}
                </td>
                <td
                  className={`border-t border-terminal-border px-4 py-3 text-sm font-semibold ${
                    metric.premiumPct === null
                      ? "text-terminal-muted"
                      : metric.premiumPct > 0
                        ? "text-terminal-danger"
                        : "text-terminal-accent"
                  }`}
                >
                  {metric.premiumPct === null ? "N/A" : formatPercent(metric.premiumPct)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
