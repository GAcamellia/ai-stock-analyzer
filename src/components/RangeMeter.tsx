import { formatMoney } from "@/lib/metrics";

interface RangeMeterProps {
  currentPrice: number;
  low: number;
  high: number;
  currency: string;
}

export default function RangeMeter({ currentPrice, low, high, currency }: RangeMeterProps) {
  const spread = high - low;
  const rawPosition = spread <= 0 ? 0 : ((currentPrice - low) / spread) * 100;
  const position = Math.min(100, Math.max(0, rawPosition));

  return (
    <div className="rounded-2xl border border-terminal-border bg-[#07111f] p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-terminal-muted">52 Week Range</p>
          <p className="mt-2 text-sm text-terminal-text">Current price sits inside the last one-year trading band.</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">Current</p>
          <p className="mt-2 text-xl font-semibold text-terminal-text">{formatMoney(currentPrice, currency)}</p>
        </div>
      </div>
      <div className="mt-5">
        <div className="relative h-2 rounded-full bg-terminal-border/80">
          <div className="absolute inset-y-0 rounded-full bg-gradient-to-r from-terminal-warning via-terminal-accent to-[#7dd3fc]" />
          <div
            aria-hidden
            className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-[#04110e] bg-terminal-text shadow-[0_0_12px_rgba(232,237,246,0.4)]"
            style={{ left: `calc(${position}% - 8px)` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-sm text-terminal-muted">
          <span>{formatMoney(low, currency)}</span>
          <span>{position.toFixed(1)}% of range</span>
          <span>{formatMoney(high, currency)}</span>
        </div>
      </div>
    </div>
  );
}
