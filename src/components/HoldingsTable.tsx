import { formatPercent } from "@/lib/metrics";
import type { EtfHolding } from "@/types/stock";

export default function HoldingsTable({ holdings }: { holdings: EtfHolding[] }) {
  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Top Holdings</h2>
          <p className="mt-1 text-sm text-terminal-muted">Largest positions currently visible through Yahoo Finance fund data.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          {holdings.length} Rows
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border border-terminal-border">
          <thead className="bg-[#08111f] text-left">
            <tr>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Symbol</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Holding</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Weight</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((holding) => (
              <tr className="bg-[#07111f]" key={holding.symbol}>
                <td className="border-t border-terminal-border px-4 py-3 text-sm font-semibold text-terminal-text">{holding.symbol}</td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">{holding.name}</td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm font-semibold text-terminal-accent">
                  {holding.weight === null ? "N/A" : formatPercent(holding.weight)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
