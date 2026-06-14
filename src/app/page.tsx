import AppModeNav from "@/components/AppModeNav";
import ComparisonSearchBar from "@/components/ComparisonSearchBar";
import EntryCardGrid from "@/components/EntryCardGrid";
import SearchBar from "@/components/SearchBar";

const watchlist = ["AAPL", "NVDA", "MSFT", "TSLA", "META", "SPY", "QQQ", "600519", "000001", "0700.HK"];
const highlights = [
  { label: "Data Source", value: "Yahoo Finance" },
  { label: "Coverage", value: "US, ETFs, HK, A-share tickers" },
  { label: "Outputs", value: "Research views, comparison, ETF analysis, and beginner portfolio plans" }
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <AppModeNav
        items={[
          { href: "/", label: "Home", hint: "Choose a research workflow.", active: true },
          { href: "/portfolio", label: "Portfolio", hint: "Beginner-friendly model allocations." },
          { href: "/analyze/AAPL", label: "Analyze", hint: "Single stock or ETF deep dive." },
          { href: "/compare/AAPL/MSFT", label: "Compare", hint: "Two-stock scorecard and strategy view." },
        ]}
      />

      <section className="mb-8 rounded-[28px] border border-terminal-border/80 bg-[#060c18]/80 px-5 py-8 shadow-glow sm:px-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.9fr)] lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.24em] text-terminal-accent">AI Stock Analyzer</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-terminal-text sm:text-5xl">
              Research stocks, compare ideas, and start from a cleaner beginner portfolio plan.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-terminal-muted sm:text-base">
              Use the analyzer for single names and ETFs, compare two stocks side by side, or open the portfolio workflow for a beginner-friendly model allocation built around diversification and rebalancing discipline.
            </p>
          </div>
          <div className="grid gap-3">
            {highlights.map((item) => (
              <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4" key={item.label}>
                <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">{item.label}</p>
                <p className="mt-2 text-sm font-semibold text-terminal-text">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <SearchBar />
        <ComparisonSearchBar initialLeft="AAPL" initialRight="MSFT" />
      </section>

      <EntryCardGrid />

      <section className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
        <div className="panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-terminal-text">What You Get</h2>
              <p className="mt-1 text-sm text-terminal-muted">A compact workflow for quick retail stock checks.</p>
            </div>
            <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
              Free Stack
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Step 1</p>
              <p className="mt-2 text-sm font-semibold text-terminal-text">Fetch one-year price history, profile, and normalized market symbol.</p>
            </div>
            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Step 2</p>
              <p className="mt-2 text-sm font-semibold text-terminal-text">Compute return, volatility, max drawdown, risk score, and valuation stance.</p>
            </div>
            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Step 3</p>
              <p className="mt-2 text-sm font-semibold text-terminal-text">Render charts, peer tables, ETF holdings, comparison scorecards, and a more research-style analysis summary.</p>
            </div>
          </div>
        </div>

        <div className="panel rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-terminal-text">Supported Symbols</h2>
          <p className="mt-1 text-sm text-terminal-muted">Common US equities, ETFs, Hong Kong tickers with suffixes, and A-share codes like 600519 or 000001.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {watchlist.map((symbol) => (
              <span
                className="rounded-full border border-terminal-border bg-[#07111f] px-3 py-2 text-xs uppercase tracking-[0.18em] text-terminal-text"
                key={symbol}
              >
                {symbol}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
