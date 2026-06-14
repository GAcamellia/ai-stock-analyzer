import { formatPercent, formatPlainNumber } from "@/lib/metrics";
import type { BacktestProfile } from "@/types/stock";

const strategyOrder = ["buyHold", "maCrossover", "momentum"];

export default function BacktestComparisonTable({
  leftSymbol,
  leftBacktest,
  rightSymbol,
  rightBacktest,
}: {
  leftSymbol: string;
  leftBacktest: BacktestProfile;
  rightSymbol: string;
  rightBacktest: BacktestProfile;
}) {
  const rows = strategyOrder.map((key) => {
    const left = leftBacktest.strategies.find((strategy) => strategy.key === key);
    const right = rightBacktest.strategies.find((strategy) => strategy.key === key);
    return { key, left, right };
  });

  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Strategy Comparison</h2>
          <p className="mt-1 text-sm text-terminal-muted">Compare identical strategies across both stocks before drawing any quant conclusions.</p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          Phase 4
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-[920px] border-separate border-spacing-0 overflow-hidden rounded-2xl border border-terminal-border">
          <thead className="bg-[#08111f] text-left">
            <tr>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Strategy</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">{leftSymbol} Return</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">{rightSymbol} Return</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">{leftSymbol} Sharpe</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">{rightSymbol} Sharpe</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Trades</th>
              <th className="px-4 py-3 text-xs uppercase tracking-[0.18em] text-terminal-muted">Exposure</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr className="bg-[#07111f]" key={row.key}>
                <td className="border-t border-terminal-border px-4 py-3 text-sm font-semibold text-terminal-text">
                  {row.left?.label ?? row.right?.label ?? row.key}
                </td>
                <td className={`border-t border-terminal-border px-4 py-3 text-sm font-semibold ${(row.left?.totalReturn ?? 0) >= (row.right?.totalReturn ?? 0) ? "text-terminal-accent" : "text-terminal-danger"}`}>
                  {row.left ? formatPercent(row.left.totalReturn) : "N/A"}
                </td>
                <td className={`border-t border-terminal-border px-4 py-3 text-sm font-semibold ${(row.right?.totalReturn ?? 0) > (row.left?.totalReturn ?? 0) ? "text-terminal-accent" : "text-terminal-danger"}`}>
                  {row.right ? formatPercent(row.right.totalReturn) : "N/A"}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {row.left?.sharpeRatio === null || row.left?.sharpeRatio === undefined ? "N/A" : formatPlainNumber(row.left.sharpeRatio)}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {row.right?.sharpeRatio === null || row.right?.sharpeRatio === undefined ? "N/A" : formatPlainNumber(row.right.sharpeRatio)}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {row.left?.tradeCount ?? "N/A"} / {row.right?.tradeCount ?? "N/A"}
                </td>
                <td className="border-t border-terminal-border px-4 py-3 text-sm text-terminal-text">
                  {row.left ? formatPercent(row.left.exposureRatio) : "N/A"} / {row.right ? formatPercent(row.right.exposureRatio) : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
