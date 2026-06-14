"use client";

import { formatMoney } from "@/lib/metrics";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { PricePoint } from "@/types/stock";

export default function PriceChart({ currency = "USD", data }: { data: PricePoint[]; currency?: string }) {
  const latest = data[data.length - 1];
  const first = data[0];
  const change = latest && first ? latest.close - first.close : 0;
  const changeLabel = `${change >= 0 ? "+" : ""}${change.toFixed(2)}`;

  return (
    <div className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Price History</h2>
          <p className="mt-1 text-sm text-terminal-muted">Trailing twelve months of closing prices.</p>
        </div>
        <div className="text-right">
          <span className="text-xs uppercase tracking-[0.2em] text-terminal-muted">1Y Change</span>
          <p className={`mt-2 text-sm font-semibold ${change >= 0 ? "text-terminal-accent" : "text-terminal-danger"}`}>
            ${changeLabel}
          </p>
        </div>
      </div>
      <div className="h-[280px] sm:h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6ee7b7" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#6ee7b7" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(142, 161, 192, 0.14)" vertical={false} />
            <XAxis dataKey="date" minTickGap={32} stroke="#8ea1c0" tick={{ fontSize: 12 }} />
            <YAxis
              domain={["auto", "auto"]}
              stroke="#8ea1c0"
              tick={{ fontSize: 12 }}
              tickFormatter={(value: number) => formatMoney(value, currency)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#07111f",
                border: "1px solid #1f314f",
                borderRadius: "12px",
                color: "#e8edf6"
              }}
              labelFormatter={(label) => `Date: ${label}`}
              formatter={(value: number) => [formatMoney(value, currency), "Close"]}
            />
            <Area dataKey="close" fill="url(#priceFill)" stroke="#6ee7b7" strokeWidth={2} type="monotone" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
