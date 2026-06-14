"use client";

import { useMemo, useState } from "react";
import { formatPercent, formatPlainNumber } from "@/lib/metrics";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { BacktestProfile } from "@/types/stock";

const strategyColors: Record<string, string> = {
  buyHold: "#6ee7b7",
  maCrossover: "#60a5fa",
  momentum: "#f59e0b",
};

export default function BacktestPanel({ backtest }: { backtest: BacktestProfile }) {
  const [selectedKey, setSelectedKey] = useState(backtest.strategies[0]?.key ?? "buyHold");

  const selected = backtest.strategies.find((strategy) => strategy.key === selectedKey) ?? backtest.strategies[0];
  const chartData = useMemo(() => {
    return selected.history.map((point) => ({
      date: point.date,
      equity: point.equity,
    }));
  }, [selected]);

  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Backtesting Engine</h2>
          <p className="mt-1 text-sm text-terminal-muted">Three one-year strategy views using the current daily price history.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {backtest.strategies.map((strategy) => {
            const active = strategy.key === selected.key;
            return (
              <button
                className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.16em] transition ${
                  active
                    ? "border-terminal-accent/40 bg-terminal-accent/10 text-terminal-accent"
                    : "border-terminal-border bg-[#07111f] text-terminal-muted hover:text-terminal-text"
                }`}
                key={strategy.key}
                onClick={() => setSelectedKey(strategy.key)}
                type="button"
              >
                {strategy.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4 text-sm leading-6 text-terminal-text">
        {backtest.summary}
      </p>

      <div className="mt-4 grid gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Return</p>
          <p className={`mt-2 text-xl font-semibold ${selected.totalReturn >= 0 ? "text-terminal-accent" : "text-terminal-danger"}`}>
            {formatPercent(selected.totalReturn)}
          </p>
        </div>
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Max Drawdown</p>
          <p className="mt-2 text-xl font-semibold text-terminal-danger">{formatPercent(selected.maxDrawdown)}</p>
        </div>
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Sharpe Ratio</p>
          <p className="mt-2 text-xl font-semibold text-terminal-text">
            {selected.sharpeRatio === null ? "N/A" : formatPlainNumber(selected.sharpeRatio)}
          </p>
        </div>
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Trades</p>
          <p className="mt-2 text-xl font-semibold text-terminal-text">{selected.tradeCount}</p>
        </div>
        <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Exposure</p>
          <p className="mt-2 text-xl font-semibold text-terminal-text">{formatPercent(selected.exposureRatio)}</p>
        </div>
      </div>

      <div className="mt-5 h-[300px] sm:h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid stroke="rgba(142, 161, 192, 0.14)" vertical={false} />
            <XAxis dataKey="date" minTickGap={32} stroke="#8ea1c0" tick={{ fontSize: 12 }} />
            <YAxis
              domain={["auto", "auto"]}
              stroke="#8ea1c0"
              tick={{ fontSize: 12 }}
              tickFormatter={(value: number) => `${value.toFixed(2)}x`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#07111f",
                border: "1px solid #1f314f",
                borderRadius: "12px",
                color: "#e8edf6",
              }}
              labelFormatter={(label) => `Date: ${label}`}
              formatter={(value: number) => [`${value.toFixed(2)}x`, "Equity"]}
            />
            <Line
              dataKey="equity"
              dot={false}
              stroke={strategyColors[selected.key] ?? "#6ee7b7"}
              strokeWidth={2.5}
              type="monotone"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
