interface AnalysisReportProps {
  companyName: string;
  symbol: string;
  report: string[];
  summary: string;
}

export default function AnalysisReport({
  companyName,
  symbol,
  report,
  summary
}: AnalysisReportProps) {
  const signalTone = (text: string) => {
    const lowered = text.toLowerCase();

    if (lowered.includes("strong") || lowered.includes("contained") || lowered.includes("moderate")) {
      return "border-terminal-accent/30 bg-terminal-accent/10";
    }

    if (lowered.includes("weak") || lowered.includes("high") || lowered.includes("elevated")) {
      return "border-terminal-danger/30 bg-terminal-danger/10";
    }

    return "border-terminal-border bg-[#07111f]";
  };

  return (
    <section className="panel rounded-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-terminal-text">Analysis Report</h2>
          <p className="mt-1 text-sm text-terminal-muted">
            {companyName} ({symbol})
          </p>
        </div>
        <div className="rounded-full border border-terminal-border px-3 py-1 text-xs uppercase tracking-[0.18em] text-terminal-muted">
          Auto Summary
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        {report.map((item) => (
          <div
            className={`rounded-xl border px-4 py-4 text-sm leading-6 text-terminal-text ${signalTone(item)}`}
            key={item}
          >
            {item}
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-xl border border-terminal-accent/30 bg-terminal-accent/10 px-4 py-4 text-sm leading-6 text-terminal-text">
        {summary}
      </div>
    </section>
  );
}
