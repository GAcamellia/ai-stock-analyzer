import { formatPercent } from "@/lib/metrics";
import type { WeightingItem } from "@/types/stock";

interface AllocationPanelProps {
  assetClasses: WeightingItem[];
  sectorWeightings: WeightingItem[];
}

function WeightingList({ items, title, emptyLabel }: { items: WeightingItem[]; title: string; emptyLabel: string }) {
  return (
    <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4">
      <h3 className="text-sm font-semibold text-terminal-text">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-terminal-muted">{emptyLabel}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-terminal-text">{item.label}</span>
                <span className="font-semibold text-terminal-text">{formatPercent(item.weight)}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#0b1627]">
                <div className="h-full rounded-full bg-terminal-accent" style={{ width: `${Math.max(item.weight * 100, 4)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AllocationPanel({ assetClasses, sectorWeightings }: AllocationPanelProps) {
  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Portfolio Mix</h2>
          <p className="mt-1 text-sm text-terminal-muted">Asset-class and sector concentration across the fund.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          Allocation
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <WeightingList items={assetClasses} title="Asset Classes" emptyLabel="Asset-class exposure data is unavailable." />
        <WeightingList items={sectorWeightings} title="Sector Weightings" emptyLabel="Sector allocation data is unavailable." />
      </div>
    </section>
  );
}
