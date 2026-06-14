import type { RiskProfile } from "@/types/stock";

function toneClass(rating: string) {
  if (rating === "High") {
    return "text-terminal-danger border-terminal-danger/30 bg-terminal-danger/10";
  }

  if (rating === "Elevated") {
    return "text-terminal-warning border-terminal-warning/30 bg-terminal-warning/10";
  }

  if (rating === "Low") {
    return "text-terminal-accent border-terminal-accent/30 bg-terminal-accent/10";
  }

  return "text-terminal-text border-terminal-border bg-[#07111f]";
}

export default function RiskRatingPanel({ risk }: { risk: RiskProfile }) {
  const scoreWidth = `${Math.max(6, Math.min(risk.score, 100))}%`;
  const impactWidth: Record<string, string> = {
    Low: "32%",
    Moderate: "62%",
    High: "90%"
  };

  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Risk Rating</h2>
          <p className="mt-1 text-sm text-terminal-muted">A scored view of price stress and balance-sheet sensitivity.</p>
        </div>
        <div className={`rounded-2xl border px-4 py-3 text-right ${toneClass(risk.rating)}`}>
          <p className="text-xs uppercase tracking-[0.18em]">Rating</p>
          <p className="mt-2 text-2xl font-semibold">{risk.rating}</p>
          <p className="mt-1 text-sm">{risk.score}/100</p>
        </div>
      </div>
      <p className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4 text-sm leading-6 text-terminal-text">
        {risk.summary}
      </p>
      <div className="mt-4 rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-terminal-muted">
          <span>Score Scale</span>
          <span>{risk.score}/100</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#0b1627]">
          <div className={`h-full rounded-full ${toneClass(risk.rating).split(" ")[0]} bg-current`} style={{ width: scoreWidth }} />
        </div>
        <div className="mt-3 flex justify-between text-[11px] uppercase tracking-[0.12em] text-terminal-muted">
          <span>Low</span>
          <span>Moderate</span>
          <span>Elevated</span>
          <span>High</span>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {risk.factors.map((factor) => (
          <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4" key={factor.label}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">{factor.label}</p>
                <p className="mt-2 text-base font-semibold text-terminal-text">{factor.value}</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.18em] ${toneClass(factor.impact)}`}>
                {factor.impact}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#0b1627]">
              <div
                className={`h-full rounded-full ${toneClass(factor.impact).split(" ")[0]} bg-current`}
                style={{ width: impactWidth[factor.impact] ?? "48%" }}
              />
            </div>
            <p className="mt-3 text-sm leading-6 text-terminal-muted">{factor.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
