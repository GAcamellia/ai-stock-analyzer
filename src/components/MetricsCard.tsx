import { cn } from "@/lib/utils";

interface MetricsCardProps {
  label: string;
  value: string;
  tone?: "default" | "positive" | "negative" | "warning";
}

const toneMap = {
  default: "text-terminal-text",
  positive: "text-terminal-accent",
  negative: "text-terminal-danger",
  warning: "text-terminal-warning"
} satisfies Record<NonNullable<MetricsCardProps["tone"]>, string>;

export default function MetricsCard({
  label,
  value,
  tone = "default"
}: MetricsCardProps) {
  return (
    <div className="panel rounded-2xl p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-terminal-muted">{label}</p>
      <p className={cn("mt-3 text-2xl font-semibold sm:text-3xl", toneMap[tone])}>{value}</p>
    </div>
  );
}
