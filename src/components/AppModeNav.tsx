import type { Route } from "next";
import Link from "next/link";

type NavItem = {
  href: string;
  label: string;
  hint: string;
  active?: boolean;
};

export default function AppModeNav({ items }: { items: NavItem[] }) {
  return (
    <nav className="mb-6 grid gap-3 lg:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Link
          className={`rounded-2xl border px-4 py-4 transition ${
            item.active
              ? "border-terminal-accent/40 bg-terminal-accent/10"
              : "border-terminal-border bg-[#07111f] hover:border-terminal-accent/30"
          }`}
          href={item.href as Route}
          key={item.href}
        >
          <p className={`text-xs uppercase tracking-[0.18em] ${item.active ? "text-terminal-accent" : "text-terminal-muted"}`}>
            {item.label}
          </p>
          <p className="mt-2 text-sm font-semibold text-terminal-text">{item.hint}</p>
        </Link>
      ))}
    </nav>
  );
}
