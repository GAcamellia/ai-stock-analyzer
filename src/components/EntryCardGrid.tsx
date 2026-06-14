import type { Route } from "next";
import Link from "next/link";

const entries = [
  {
    eyebrow: "Single Name",
    title: "Stock Analyzer",
    description: "Open a full research view with risk, valuation, peers, and quant signals.",
    href: "/analyze/AAPL",
    cta: "Open Analyzer",
  },
  {
    eyebrow: "Side by Side",
    title: "Stock Comparison",
    description: "Compare two equities across return, valuation, risk, and strategy behavior.",
    href: "/compare/AAPL/MSFT",
    cta: "Open Compare",
  },
  {
    eyebrow: "Fund View",
    title: "ETF Research",
    description: "Inspect holdings, allocation, performance windows, and fund structure.",
    href: "/analyze/SPY",
    cta: "Open ETF View",
  },
  {
    eyebrow: "Beginner Plan",
    title: "Portfolio Recommendation",
    description: "Start from a guided beginner allocation with clear roles, weights, and rebalancing rules.",
    href: "/portfolio",
    cta: "Open Portfolio",
  },
];

export default function EntryCardGrid() {
  return (
    <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {entries.map((entry) => (
        <div className="panel rounded-2xl p-5 sm:p-6" key={entry.title}>
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">{entry.eyebrow}</p>
          <h2 className="mt-3 text-xl font-semibold text-terminal-text">{entry.title}</h2>
          <p className="mt-3 text-sm leading-7 text-terminal-muted">{entry.description}</p>
          <Link
            className="mt-5 inline-flex h-11 items-center rounded-xl border border-terminal-accent/40 bg-terminal-accent/10 px-4 text-sm font-semibold uppercase tracking-[0.16em] text-terminal-accent transition hover:brightness-110"
            href={entry.href as Route}
          >
            {entry.cta}
          </Link>
        </div>
      ))}
    </section>
  );
}
