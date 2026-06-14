import type { PortfolioRecommendation } from "@/types/stock";

function ratingTone(rating: string) {
  if (rating.includes("Core")) {
    return "text-terminal-accent border-terminal-accent/30 bg-terminal-accent/10";
  }

  if (rating.includes("Watchlist")) {
    return "text-terminal-danger border-terminal-danger/30 bg-terminal-danger/10";
  }

  return "text-terminal-warning border-terminal-warning/30 bg-terminal-warning/10";
}

export default function PortfolioRecommendationPanel({
  portfolio,
}: {
  portfolio: PortfolioRecommendation;
}) {
  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Portfolio Recommendation</h2>
          <p className="mt-1 text-sm text-terminal-muted">
            A role-based portfolio fit view using risk, valuation, market structure, and strategy behavior.
          </p>
        </div>
        <div className={`rounded-2xl border px-4 py-3 ${ratingTone(portfolio.rating)}`}>
          <p className="text-xs uppercase tracking-[0.18em]">Portfolio Fit</p>
          <p className="mt-2 text-xl font-semibold">{portfolio.rating}</p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Role</p>
          <p className="mt-2 text-base font-semibold text-terminal-text">{portfolio.role}</p>
          <p className="mt-3 text-sm leading-6 text-terminal-text">{portfolio.summary}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Target Weight</p>
            <p className="mt-2 text-2xl font-semibold text-terminal-text">
              {portfolio.targetWeightRange.min}% - {portfolio.targetWeightRange.max}%
            </p>
            <p className="mt-2 text-sm leading-6 text-terminal-muted">Suggested sizing range inside an aligned portfolio sleeve.</p>
          </div>
          <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Suitable For</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {portfolio.suitableFor.map((profile) => (
                <span
                  className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.16em] text-terminal-text"
                  key={profile}
                >
                  {profile}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Why It Fits</p>
          <div className="mt-3 space-y-3">
            {portfolio.strengths.map((item) => (
              <p className="rounded-2xl border border-terminal-border/80 px-3 py-3 text-sm leading-6 text-terminal-text" key={item}>
                {item}
              </p>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Watchouts</p>
          <div className="mt-3 space-y-3">
            {portfolio.watchouts.map((item) => (
              <p className="rounded-2xl border border-terminal-border/80 px-3 py-3 text-sm leading-6 text-terminal-text" key={item}>
                {item}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Pairing Ideas</p>
          <div className="mt-3 space-y-3">
            {portfolio.pairingIdeas.map((idea) => (
              <div className="rounded-2xl border border-terminal-border/80 px-3 py-3" key={idea.label}>
                <p className="text-sm font-semibold text-terminal-text">{idea.label}</p>
                <p className="mt-1 text-sm leading-6 text-terminal-muted">{idea.rationale}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Rebalance Triggers</p>
          <div className="mt-3 space-y-3">
            {portfolio.rebalanceTriggers.map((trigger) => (
              <p className="rounded-2xl border border-terminal-border/80 px-3 py-3 text-sm leading-6 text-terminal-text" key={trigger}>
                {trigger}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
