import { formatPercent, formatPlainNumber } from "@/lib/metrics";
import type { ComparisonSection, StockOverview } from "@/types/stock";

function displayValue(section: ComparisonSection, value: number | null) {
  if (value === null) {
    return "N/A";
  }

  if (section.key === "risk") {
    return `${formatPlainNumber(value)}/100`;
  }

  if (section.key === "growth" || section.key === "return") {
    return formatPercent(value);
  }

  return formatPlainNumber(value);
}

function winnerClass(section: ComparisonSection, side: "left" | "right") {
  if (section.winner === "tie") {
    return "border-terminal-border bg-[#07111f]";
  }

  return section.winner === side
    ? "border-terminal-accent/30 bg-terminal-accent/10"
    : "border-terminal-border bg-[#07111f]";
}

export default function ComparisonScorecard({
  left,
  right,
  sections,
}: {
  left: StockOverview;
  right: StockOverview;
  sections: ComparisonSection[];
}) {
  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Comparison Scorecard</h2>
          <p className="mt-1 text-sm text-terminal-muted">A compact call on growth, valuation, risk, and return.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          4 Lenses
        </div>
      </div>
      <div className="grid gap-3 xl:grid-cols-2">
        {sections.map((section) => (
          <div className="rounded-2xl border border-terminal-border bg-[#06101d] p-4" key={section.key}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">{section.label}</p>
                <p className="mt-2 text-sm text-terminal-muted">{section.detail}</p>
              </div>
              <span className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-text">
                {section.winner === "tie" ? "Tie" : `${section.winner === "left" ? left.symbol : right.symbol} Lead`}
              </span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className={`rounded-xl border px-4 py-4 ${winnerClass(section, "left")}`}>
                <p className="text-xs uppercase tracking-[0.16em] text-terminal-muted">{left.symbol}</p>
                <p className="mt-2 text-xl font-semibold text-terminal-text">{displayValue(section, section.leftMetric)}</p>
              </div>
              <div className={`rounded-xl border px-4 py-4 ${winnerClass(section, "right")}`}>
                <p className="text-xs uppercase tracking-[0.16em] text-terminal-muted">{right.symbol}</p>
                <p className="mt-2 text-xl font-semibold text-terminal-text">{displayValue(section, section.rightMetric)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
