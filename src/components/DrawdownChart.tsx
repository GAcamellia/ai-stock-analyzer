"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DrawdownPoint } from "@/types/stock";

export default function DrawdownChart({ data }: { data: DrawdownPoint[] }) {
  const minDrawdown = data.reduce((lowest, point) => Math.min(lowest, point.drawdown), 0);

  return (
    <div className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Drawdown Curve</h2>
          <p className="mt-1 text-sm text-terminal-muted">Shows peak-to-trough pressure across the same period.</p>
        </div>
        <div className="text-right">
          <span className="text-xs uppercase tracking-[0.2em] text-terminal-muted">Worst Point</span>
          <p className="mt-2 text-sm font-semibold text-terminal-danger">{(minDrawdown * 100).toFixed(2)}%</p>
        </div>
      </div>
      <div className="h-[280px] sm:h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="drawdownFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f87171" stopOpacity={0.38} />
                <stop offset="95%" stopColor="#f87171" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(142, 161, 192, 0.14)" vertical={false} />
            <XAxis dataKey="date" minTickGap={32} stroke="#8ea1c0" tick={{ fontSize: 12 }} />
            <YAxis
              domain={["auto", 0]}
              stroke="#8ea1c0"
              tick={{ fontSize: 12 }}
              tickFormatter={(value: number) => `${(value * 100).toFixed(0)}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#07111f",
                border: "1px solid #1f314f",
                borderRadius: "12px",
                color: "#e8edf6"
              }}
              labelFormatter={(label) => `Date: ${label}`}
              formatter={(value: number) => [`${(value * 100).toFixed(2)}%`, "Drawdown"]}
            />
            <Area dataKey="drawdown" fill="url(#drawdownFill)" stroke="#f87171" strokeWidth={2} type="monotone" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
