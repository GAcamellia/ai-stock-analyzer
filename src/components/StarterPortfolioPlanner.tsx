"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildRecommendedBasket,
  filterUniverse,
  getAvailableSectors,
  MARKET_OPTIONS,
  PROFILE_OPTIONS,
  rebalanceCustomBasket,
  type AssetTypeFilter,
  type MarketKey,
  type PortfolioUniverseItem,
  type ProfileKey,
  type RiskBand,
} from "@/lib/portfolioUniverse";

function formatBudget(value: number, currency: "USD" | "CNY" | "HKD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function buildContributionGuidance(budget: number, currency: "USD" | "CNY" | "HKD") {
  if (budget < 5000 && currency === "USD") {
    return "For smaller budgets, build the core ETF sleeves first and add stock satellites later.";
  }
  if (budget < 30000 && currency === "CNY") {
    return "For smaller budgets, start with the broad-market ETF core and phase in individual names gradually.";
  }
  if (budget < 40000 && currency === "HKD") {
    return "For smaller budgets, anchor the portfolio with tracker funds before filling the higher-volatility sleeves.";
  }

  return "Your budget is large enough to spread across the generated basket while still using staged entries.";
}

function weightTone(weight: number) {
  if (weight >= 20) {
    return "border-terminal-accent/30 bg-terminal-accent/10 text-terminal-accent";
  }

  if (weight >= 12) {
    return "border-terminal-border bg-[#07111f] text-terminal-text";
  }

  return "border-terminal-warning/30 bg-terminal-warning/10 text-terminal-warning";
}

const RISK_OPTIONS: Array<{ value: RiskBand; label: string }> = [
  { value: "Low", label: "Low" },
  { value: "Moderate", label: "Moderate" },
  { value: "High", label: "High" },
];

const ASSET_TYPE_OPTIONS: Array<{ value: AssetTypeFilter; label: string }> = [
  { value: "all", label: "All Assets" },
  { value: "ETF", label: "ETF Only" },
  { value: "Equity", label: "Stocks Only" },
];

export default function StarterPortfolioPlanner() {
  const [marketKey, setMarketKey] = useState<MarketKey>("global");
  const [profileKey, setProfileKey] = useState<ProfileKey>("balanced");
  const [budgetInput, setBudgetInput] = useState("100000");
  const [assetType, setAssetType] = useState<AssetTypeFilter>("all");
  const [sector, setSector] = useState("all");
  const [maxRisk, setMaxRisk] = useState<RiskBand>("High");
  const [customSymbols, setCustomSymbols] = useState<string[]>([]);

  const market = useMemo(
    () => MARKET_OPTIONS.find((item) => item.key === marketKey) ?? MARKET_OPTIONS[3],
    [marketKey]
  );
  const budget = Number.parseFloat(budgetInput) > 0 ? Number.parseFloat(budgetInput) : 0;
  const sectors = useMemo(() => getAvailableSectors(marketKey), [marketKey]);
  const filters = { marketKey, profileKey, assetType, sector, maxRisk };
  const filteredUniverse = useMemo(() => filterUniverse(filters), [filters]);
  const autoBasket = useMemo(() => buildRecommendedBasket(filters, budget), [filters, budget]);
  const baseUniverse = useMemo(
    () => filterUniverse({ marketKey, profileKey, assetType: "all", sector: "all", maxRisk: "High" }),
    [marketKey, profileKey]
  );
  const customUniverseItems = useMemo(
    () =>
      customSymbols
        .map((symbol) => baseUniverse.find((item) => item.symbol === symbol))
        .filter((item): item is PortfolioUniverseItem => Boolean(item)),
    [baseUniverse, customSymbols]
  );
  const recommendedBasket = useMemo(
    () => (customUniverseItems.length > 0 ? rebalanceCustomBasket(customUniverseItems, profileKey, budget) : autoBasket),
    [autoBasket, budget, customUniverseItems, profileKey]
  );
  const topBuckets = recommendedBasket.slice(0, 3);
  const totalEquityWeight = recommendedBasket
    .filter((item) => item.assetType === "Equity")
    .reduce((sum, item) => sum + item.weight, 0);
  const totalEtfWeight = recommendedBasket
    .filter((item) => item.assetType === "ETF")
    .reduce((sum, item) => sum + item.weight, 0);
  const autoBasketSymbols = useMemo(() => autoBasket.map((item) => item.symbol), [autoBasket]);
  const selectedSymbolSet = useMemo(() => new Set(customSymbols), [customSymbols]);
  const disciplineWarnings = useMemo(() => {
    const warnings: string[] = [];
    const topHolding = recommendedBasket[0];

    if (topHolding && topHolding.weight > 30) {
      warnings.push(`${topHolding.symbol} is above 30% of the basket, which is concentrated for a beginner portfolio.`);
    }
    if (totalEquityWeight > 75 && profileKey !== "growth") {
      warnings.push("Equity exposure is running high for the selected profile. Consider adding more ETF or defensive ballast.");
    }
    if (totalEtfWeight < 30) {
      warnings.push("ETF exposure is low. Broad funds usually make beginner portfolios easier to hold and rebalance.");
    }
    if (recommendedBasket.filter((item) => item.assetType === "Equity").length >= 5 && totalEquityWeight > 60) {
      warnings.push("There are many stock sleeves relative to the basket size. That can make monitoring and rebalancing harder.");
    }

    return warnings;
  }, [profileKey, recommendedBasket, totalEquityWeight, totalEtfWeight]);
  const basketSummary = useMemo(() => {
    const topHolding = recommendedBasket[0];
    const averageRisk =
      recommendedBasket.length === 0
        ? "N/A"
        : totalEquityWeight > 65
          ? "Growth-Leaning"
          : totalEquityWeight > 40
            ? "Balanced"
            : "Defensive";
    const concentration =
      topHolding && topHolding.weight > 30
        ? "High"
        : topHolding && topHolding.weight > 22
          ? "Moderate"
          : "Low";
    const recommendationStrength =
      disciplineWarnings.length === 0
        ? "Strong"
        : disciplineWarnings.length <= 2
          ? "Usable"
          : "Needs Review";

    return {
      averageRisk,
      concentration,
      recommendationStrength,
      holdingsCount: recommendedBasket.length,
      topHoldingSymbol: topHolding?.symbol ?? "N/A",
      topHoldingWeight: topHolding?.weight ?? 0,
    };
  }, [disciplineWarnings.length, recommendedBasket, totalEquityWeight]);

  useEffect(() => {
    setCustomSymbols(autoBasketSymbols);
  }, [marketKey, profileKey, assetType, sector, maxRisk]);

  function toggleBasketItem(symbol: string) {
    setCustomSymbols((current) =>
      current.includes(symbol) ? current.filter((item) => item !== symbol) : [...current, symbol]
    );
  }

  function resetBasket() {
    setCustomSymbols(autoBasketSymbols);
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-[28px] border border-terminal-border/80 bg-[#060c18]/80 px-5 py-7 shadow-glow sm:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.24em] text-terminal-accent">Portfolio Recommendation</p>
            <h1 className="mt-3 text-3xl font-semibold text-terminal-text sm:text-4xl">
              Generate a beginner portfolio from a larger stock pool, not just a fixed template.
            </h1>
            <p className="mt-3 text-sm leading-7 text-terminal-muted sm:text-base">
              Choose the market, risk profile, budget, and filters you want. The tool then builds a starter basket from a broader candidate universe across US, A-share, Hong Kong, or cross-market ideas.
            </p>
          </div>
          <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4 text-sm text-terminal-muted">
            Educational workflow only. It helps structure diversification and sizing, but it is not personal investment advice.
          </div>
        </div>
      </div>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="panel rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-terminal-text">1. Set Your Inputs</h2>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {MARKET_OPTIONS.map((item) => (
              <button
                className={`rounded-2xl border px-4 py-4 text-left transition ${
                  item.key === market.key
                    ? "border-terminal-accent/40 bg-terminal-accent/10"
                    : "border-terminal-border bg-[#07111f] hover:border-terminal-accent/30"
                }`}
                key={item.key}
                onClick={() => {
                  setMarketKey(item.key);
                  setSector("all");
                }}
                type="button"
              >
                <p className={`text-xs uppercase tracking-[0.18em] ${item.key === market.key ? "text-terminal-accent" : "text-terminal-muted"}`}>
                  {item.label}
                </p>
                <p className="mt-2 text-sm font-semibold text-terminal-text">{item.description}</p>
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {PROFILE_OPTIONS.map((item) => (
              <button
                className={`rounded-2xl border px-4 py-4 text-left transition ${
                  item.key === profileKey
                    ? "border-terminal-accent/40 bg-terminal-accent/10"
                    : "border-terminal-border bg-[#07111f] hover:border-terminal-accent/30"
                }`}
                key={item.key}
                onClick={() => setProfileKey(item.key)}
                type="button"
              >
                <p className={`text-xs uppercase tracking-[0.18em] ${item.key === profileKey ? "text-terminal-accent" : "text-terminal-muted"}`}>
                  {item.label}
                </p>
                <p className="mt-2 text-sm font-semibold text-terminal-text">{item.subtitle}</p>
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <label className="text-xs uppercase tracking-[0.18em] text-terminal-muted" htmlFor="portfolio-budget">
                Budget
              </label>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-sm uppercase tracking-[0.18em] text-terminal-muted">{market.currency}</span>
                <input
                  className="w-full bg-transparent text-lg font-semibold text-terminal-text outline-none"
                  id="portfolio-budget"
                  inputMode="numeric"
                  min="0"
                  onChange={(event) => setBudgetInput(event.target.value)}
                  placeholder="Enter budget"
                  type="number"
                  value={budgetInput}
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-terminal-muted">{buildContributionGuidance(budget, market.currency)}</p>
            </div>

            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Market Snapshot</p>
              <p className="mt-2 text-2xl font-semibold text-terminal-text">{formatBudget(budget, market.currency)}</p>
              <p className="mt-2 text-sm leading-6 text-terminal-muted">
                {filteredUniverse.length} names currently match your filters in the {market.label} universe.
              </p>
            </div>
          </div>
        </div>

        <div className="panel rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-terminal-text">2. Filter The Universe</h2>

          <div className="mt-4">
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Asset Type</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {ASSET_TYPE_OPTIONS.map((option) => (
                <button
                  className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                    assetType === option.value
                      ? "border-terminal-accent/40 bg-terminal-accent/10 text-terminal-accent"
                      : "border-terminal-border bg-[#07111f] text-terminal-text hover:border-terminal-accent/30"
                  }`}
                  key={option.value}
                  onClick={() => setAssetType(option.value)}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <label className="text-xs uppercase tracking-[0.18em] text-terminal-muted" htmlFor="sector-filter">
                Sector
              </label>
              <select
                className="mt-3 w-full rounded-xl border border-terminal-border bg-[#08111f] px-3 py-2 text-sm text-terminal-text outline-none"
                id="sector-filter"
                onChange={(event) => setSector(event.target.value)}
                value={sector}
              >
                <option value="all">All sectors</option>
                {sectors.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <label className="text-xs uppercase tracking-[0.18em] text-terminal-muted" htmlFor="risk-filter">
                Max Risk
              </label>
              <select
                className="mt-3 w-full rounded-xl border border-terminal-border bg-[#08111f] px-3 py-2 text-sm text-terminal-text outline-none"
                id="risk-filter"
                onChange={(event) => setMaxRisk(event.target.value as RiskBand)}
                value={maxRisk}
              >
                {RISK_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">ETF Weight</p>
              <p className="mt-2 text-2xl font-semibold text-terminal-text">{totalEtfWeight}%</p>
            </div>
            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
              <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Equity Weight</p>
              <p className="mt-2 text-2xl font-semibold text-terminal-text">{totalEquityWeight}%</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel rounded-2xl p-5 sm:p-6">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Recommendation Strength</p>
          <p className="mt-2 text-2xl font-semibold text-terminal-text">{basketSummary.recommendationStrength}</p>
          <p className="mt-2 text-sm leading-6 text-terminal-muted">A quick read on whether the current basket still looks disciplined for a beginner workflow.</p>
        </div>
        <div className="panel rounded-2xl p-5 sm:p-6">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Risk Tilt</p>
          <p className="mt-2 text-2xl font-semibold text-terminal-text">{basketSummary.averageRisk}</p>
          <p className="mt-2 text-sm leading-6 text-terminal-muted">Estimated from the current ETF/equity mix and the risk level of the selected holdings.</p>
        </div>
        <div className="panel rounded-2xl p-5 sm:p-6">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Concentration</p>
          <p className="mt-2 text-2xl font-semibold text-terminal-text">{basketSummary.concentration}</p>
          <p className="mt-2 text-sm leading-6 text-terminal-muted">
            Largest holding is {basketSummary.topHoldingSymbol} at {basketSummary.topHoldingWeight}%.
          </p>
        </div>
        <div className="panel rounded-2xl p-5 sm:p-6">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Holdings Count</p>
          <p className="mt-2 text-2xl font-semibold text-terminal-text">{basketSummary.holdingsCount}</p>
          <p className="mt-2 text-sm leading-6 text-terminal-muted">Fewer names are easier to manage; more names can smooth single-stock risk if sizing stays controlled.</p>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-terminal-text">3. Generated Basket</h2>
              <p className="mt-2 text-sm leading-7 text-terminal-muted">
                This basket starts from the filtered universe instead of a hard-coded model. You can also add or remove names and the tool will rebalance weights and budget allocations immediately.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-3 text-sm font-semibold text-terminal-text transition hover:border-terminal-accent/30"
                onClick={resetBasket}
                type="button"
              >
                Reset Basket
              </button>
              <div className="rounded-2xl border border-terminal-accent/30 bg-terminal-accent/10 px-4 py-3 text-right text-terminal-accent">
                <p className="text-xs uppercase tracking-[0.18em]">Profile</p>
                <p className="mt-2 text-xl font-semibold">
                  {PROFILE_OPTIONS.find((item) => item.key === profileKey)?.label}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border border-terminal-border">
              <thead className="bg-[#08111f] text-left">
                <tr>
                  <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Symbol</th>
                  <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Weight</th>
                  <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Suggested Budget</th>
                  <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Why It Is Here</th>
                  <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Action</th>
                </tr>
              </thead>
              <tbody>
                {recommendedBasket.map((allocation) => (
                  <tr className="bg-[#07111f]" key={`${allocation.symbol}-${allocation.marketLabel}`}>
                    <td className="border-t border-terminal-border px-4 py-3">
                      <p className="text-sm font-semibold text-terminal-text">{allocation.symbol}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-terminal-muted">
                        {allocation.name} / {allocation.marketLabel}
                      </p>
                    </td>
                    <td className="border-t border-terminal-border px-4 py-3">
                      <span className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] ${weightTone(allocation.weight)}`}>
                        {allocation.weight}%
                      </span>
                    </td>
                    <td className="border-t border-terminal-border px-4 py-3 text-sm font-semibold text-terminal-text">
                      {formatBudget(allocation.budgetAmount, market.currency)}
                    </td>
                    <td className="border-t border-terminal-border px-4 py-3">
                      <p className="text-sm text-terminal-text">{allocation.role}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-terminal-muted">
                        {allocation.category} / {allocation.sector} / {allocation.risk} risk
                      </p>
                    </td>
                    <td className="border-t border-terminal-border px-4 py-3">
                      <button
                        className="rounded-xl border border-terminal-border px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-terminal-text transition hover:border-terminal-accent/30"
                        onClick={() => toggleBasketItem(allocation.symbol)}
                        type="button"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="panel rounded-2xl p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Top Budget Buckets</p>
            <div className="mt-4 space-y-3">
              {topBuckets.map((allocation) => (
                <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4" key={allocation.symbol}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-terminal-text">{allocation.symbol}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-terminal-muted">{allocation.role}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-terminal-text">{formatBudget(allocation.budgetAmount, market.currency)}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-terminal-muted">{allocation.weight}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel rounded-2xl p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Execution Notes</p>
            <div className="mt-4 space-y-3">
              <p className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4 text-sm leading-6 text-terminal-text">
                Build the broad anchors first, then scale into stock satellites over several entries instead of one day.
              </p>
              <p className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4 text-sm leading-6 text-terminal-text">
                If your filtered universe becomes too narrow, the generator can still fall back to a wider market pool before you begin customizing the basket.
              </p>
              <p className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4 text-sm leading-6 text-terminal-text">
                Use the add and remove controls to shape the basket, then pressure-test each stock sleeve in the analyzer before raising its allocation.
              </p>
            </div>
          </div>

          <div className="panel rounded-2xl p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Portfolio Guardrails</p>
            <div className="mt-4 space-y-3">
              {disciplineWarnings.length > 0 ? (
                disciplineWarnings.map((warning) => (
                  <p
                    className="rounded-2xl border border-terminal-warning/30 bg-terminal-warning/10 px-4 py-4 text-sm leading-6 text-terminal-text"
                    key={warning}
                  >
                    {warning}
                  </p>
                ))
              ) : (
                <p className="rounded-2xl border border-terminal-accent/30 bg-terminal-accent/10 px-4 py-4 text-sm leading-6 text-terminal-text">
                  Current basket stays within the basic beginner guardrails for concentration and diversification.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-terminal-text">4. Filtered Candidate Universe</h2>
            <p className="mt-1 text-sm text-terminal-muted">
              This is the broader stock and ETF pool currently available under your selected market and filters. The generated basket is chosen from here.
            </p>
          </div>
          <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
            {filteredUniverse.length} matching names
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredUniverse.length > 0 ? (
            filteredUniverse.map((item) => (
              <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4" key={`${item.symbol}-${item.marketLabel}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-terminal-text">{item.symbol}</p>
                    <p className="mt-1 text-sm text-terminal-text">{item.name}</p>
                  </div>
                  <span className="rounded-full border border-terminal-border px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-terminal-muted">
                    {item.assetType}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full border border-terminal-border px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-terminal-muted">
                    {item.category}
                  </span>
                  <span className="rounded-full border border-terminal-border px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-terminal-muted">
                    {item.sector}
                  </span>
                  <span className="rounded-full border border-terminal-border px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-terminal-muted">
                    {item.risk}
                  </span>
                </div>
                <button
                  className={`mt-4 inline-flex rounded-xl border px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition ${
                    selectedSymbolSet.has(item.symbol)
                      ? "border-terminal-accent/40 bg-terminal-accent/10 text-terminal-accent"
                      : "border-terminal-border text-terminal-text hover:border-terminal-accent/30"
                  }`}
                  onClick={() => toggleBasketItem(item.symbol)}
                  type="button"
                >
                  {selectedSymbolSet.has(item.symbol) ? "In Basket" : "Add To Basket"}
                </button>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-6 text-sm leading-6 text-terminal-muted md:col-span-2 xl:col-span-3">
              No names match the current filters. Widen the sector, asset type, or max risk setting and the basket generator will immediately have more room to work.
            </div>
          )}
        </div>
      </section>
    </section>
  );
}
