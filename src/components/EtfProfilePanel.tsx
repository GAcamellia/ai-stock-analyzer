import { formatPercent, formatPlainNumber } from "@/lib/metrics";
import type { EtfProfile } from "@/types/stock";

interface EtfProfilePanelProps {
  etf: EtfProfile;
}

export default function EtfProfilePanel({ etf }: EtfProfilePanelProps) {
  const details = [
    { label: "Category", value: etf.category ?? "N/A" },
    { label: "Fund Family", value: etf.family ?? "N/A" },
    { label: "Legal Type", value: etf.legalType ?? "N/A" },
    { label: "Expense Ratio", value: etf.expenseRatio === null ? "N/A" : formatPercent(etf.expenseRatio) },
    { label: "Turnover", value: etf.turnover === null ? "N/A" : formatPercent(etf.turnover) },
    { label: "Reported Net Assets", value: formatPlainNumber(etf.totalNetAssets) },
  ];

  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">ETF Overview</h2>
          <p className="mt-1 text-sm text-terminal-muted">Structure, costs, and mandate context for the fund.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          Fund Data
        </div>
      </div>
      <p className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4 text-sm leading-7 text-terminal-text">
        {etf.description || "Fund description is unavailable for this symbol."}
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {details.map((item) => (
          <div className="rounded-2xl border border-terminal-border bg-[#07111f] px-4 py-4" key={item.label}>
            <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">{item.label}</p>
            <p className="mt-2 text-sm font-semibold text-terminal-text">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
