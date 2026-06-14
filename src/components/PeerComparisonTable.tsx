"use client";

import { useMemo, useState } from "react";
import { formatMoney, formatPercent } from "@/lib/metrics";
import type { PeerComparisonItem, StockOverview } from "@/types/stock";

interface PeerComparisonTableProps {
  currency: string;
  overview: StockOverview;
  peers: PeerComparisonItem[];
}

type SortKey = "marketCap" | "peRatio" | "forwardPe" | "annualReturn" | "volatility" | "maxDrawdown";
type SortDirection = "asc" | "desc";

const sortOptions: { key: SortKey; label: string; preferredDirection: SortDirection }[] = [
  { key: "marketCap", label: "Market Cap", preferredDirection: "desc" },
  { key: "peRatio", label: "PE", preferredDirection: "asc" },
  { key: "forwardPe", label: "Forward PE", preferredDirection: "asc" },
  { key: "annualReturn", label: "1Y Return", preferredDirection: "desc" },
  { key: "volatility", label: "Volatility", preferredDirection: "asc" },
  { key: "maxDrawdown", label: "Max Drawdown", preferredDirection: "desc" }
];

function compareNullable(a: number | null, b: number | null, direction: SortDirection) {
  if (a === null && b === null) {
    return 0;
  }

  if (a === null) {
    return 1;
  }

  if (b === null) {
    return -1;
  }

  return direction === "asc" ? a - b : b - a;
}

export default function PeerComparisonTable({ currency, overview, peers }: PeerComparisonTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("marketCap");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const rows = [
    {
      symbol: overview.symbol,
      companyName: overview.companyName,
      currentPrice: overview.currentPrice,
      marketCap: overview.marketCap,
      peRatio: overview.peRatio,
      forwardPe: overview.forwardPe,
      annualReturn: overview.annualReturn,
      volatility: overview.volatility,
      maxDrawdown: overview.maxDrawdown,
      isPrimary: true
    },
    ...peers.map((peer) => ({ ...peer, isPrimary: false }))
  ];

  const sortedRows = useMemo(() => {
    return [...rows].sort((left, right) => {
      const result = compareNullable(left[sortKey], right[sortKey], sortDirection);

      if (result !== 0) {
        return result;
      }

      if (left.isPrimary && !right.isPrimary) {
        return -1;
      }

      if (!left.isPrimary && right.isPrimary) {
        return 1;
      }

      return left.symbol.localeCompare(right.symbol);
    });
  }, [rows, sortDirection, sortKey]);

  const topReturn = useMemo(
    () => [...rows].sort((left, right) => right.annualReturn - left.annualReturn)[0],
    [rows]
  );
  const lowestVolatility = useMemo(
    () => [...rows].sort((left, right) => left.volatility - right.volatility)[0],
    [rows]
  );

  function updateSort(nextKey: SortKey) {
    if (sortKey === nextKey) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    const nextOption = sortOptions.find((option) => option.key === nextKey);
    setSortKey(nextKey);
    setSortDirection(nextOption?.preferredDirection ?? "desc");
  }

  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Peer Comparison</h2>
          <p className="mt-1 text-sm text-terminal-muted">Compare the target with curated and screen-based peers, then sort by the lens you care about.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          {rows.length} Names
        </div>
      </div>
      <div className="mb-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-wrap gap-2">
          {sortOptions.map((option) => {
            const isActive = sortKey === option.key;
            return (
              <button
                className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.16em] transition ${
                  isActive
                    ? "border-terminal-accent/40 bg-terminal-accent/10 text-terminal-accent"
                    : "border-terminal-border bg-[#07111f] text-terminal-muted hover:text-terminal-text"
                }`}
                key={option.key}
                onClick={() => updateSort(option.key)}
                type="button"
              >
                {option.label}
                {isActive ? ` ${sortDirection === "asc" ? "↑" : "↓"}` : ""}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-terminal-muted">
          <span className="rounded-full border border-terminal-border bg-[#07111f] px-3 py-1.5">
            Best Return: <span className="text-terminal-text">{topReturn.symbol}</span>
          </span>
          <span className="rounded-full border border-terminal-border bg-[#07111f] px-3 py-1.5">
            Lowest Vol: <span className="text-terminal-text">{lowestVolatility.symbol}</span>
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-[860px] border-separate border-spacing-0 overflow-hidden rounded-2xl border border-terminal-border">
          <thead className="bg-[#08111f] text-left">
            <tr>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Symbol</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Company</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Price</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Market Cap</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">PE</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Forward PE</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">1Y Return</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Volatility</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Max DD</th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row) => (
              <tr className={row.isPrimary ? "bg-terminal-accent/10" : "bg-[#07111f]"} key={row.symbol}>
                <td className="border-t border-terminal-border px-4 py-3 text-sm font-semibold text-terminal-text">
                  <div className="flex items-center gap-2">
                    <span>{row.symbol}</span>
                    {row.isPrimary ? (
                      <span className="rounded-full border border-terminal-accent/30 bg-terminal-accent/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-terminal-accent">
                        Target
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">{row.companyName}</td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {formatMoney(row.currentPrice, currency)}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {formatMoney(row.marketCap, currency)}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {row.peRatio === null ? "N/A" : row.peRatio.toFixed(2)}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {row.forwardPe === null ? "N/A" : row.forwardPe.toFixed(2)}
                </td>
                <td
                  className={`border-t border-terminal-border px-4 py-3 text-sm font-semibold ${
                    row.annualReturn >= 0 ? "text-terminal-accent" : "text-terminal-danger"
                  }`}
                >
                  {formatPercent(row.annualReturn)}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {formatPercent(row.volatility)}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-danger">
                  {formatPercent(row.maxDrawdown)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
