import { formatPercent } from "@/lib/metrics";
import type { PerformancePeriod } from "@/types/stock";

export default function PerformancePanel({ performance }: { performance: PerformancePeriod[] }) {
  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Historical Performance</h2>
          <p className="mt-1 text-sm text-terminal-muted">Trailing returns across common research windows.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          Trailing View
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {performance.map((period) => (
          <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4" key={period.label}>
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">{period.label}</p>
            <p
              className={`mt-2 text-xl font-semibold ${
                period.return === null
                  ? "text-terminal-muted"
                  : period.return >= 0
                    ? "text-terminal-accent"
                    : "text-terminal-danger"
              }`}
            >
              {period.return === null ? "N/A" : formatPercent(period.return)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
