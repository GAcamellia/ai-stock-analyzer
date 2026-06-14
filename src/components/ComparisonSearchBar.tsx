"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

const SAMPLE_PAIRS = [
  ["AAPL", "MSFT"],
  ["NVDA", "AMD"],
  ["META", "GOOGL"],
  ["AMZN", "BABA"],
];
const SYMBOL_PATTERN = /^[A-Z0-9.-]+$/;

export default function ComparisonSearchBar({
  initialLeft = "",
  initialRight = "",
}: {
  initialLeft?: string;
  initialRight?: string;
}) {
  const router = useRouter();
  const [left, setLeft] = useState(initialLeft);
  const [right, setRight] = useState(initialRight);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextLeft = left.trim().toUpperCase();
    const nextRight = right.trim().toUpperCase();

    if (!nextLeft || !nextRight) {
      setError("Please enter two stock symbols.");
      return;
    }

    if (!SYMBOL_PATTERN.test(nextLeft) || !SYMBOL_PATTERN.test(nextRight)) {
      setError("Use letters, numbers, dots, or dashes only.");
      return;
    }

    if (nextLeft === nextRight) {
      setError("Use two different symbols for comparison.");
      return;
    }

    setError("");
    startTransition(() => {
      router.push(`/compare/${encodeURIComponent(nextLeft)}/${encodeURIComponent(nextRight)}`);
    });
  };

  return (
    <div className="panel rounded-2xl p-4 sm:p-6">
      <form className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)_auto]" onSubmit={handleSubmit}>
        <input
          aria-label="Left stock symbol"
          className="h-12 rounded-xl border border-terminal-border bg-[#07111f] px-4 text-base text-terminal-text outline-none transition focus:border-terminal-accent"
          onChange={(event) => {
            setLeft(event.target.value);
            if (error) {
              setError("");
            }
          }}
          placeholder="Left symbol, e.g. AAPL"
          value={left}
        />
        <div className="hidden h-12 items-center justify-center rounded-xl border border-terminal-border bg-[#07111f] text-xs uppercase tracking-[0.18em] text-terminal-muted lg:flex">
          vs
        </div>
        <input
          aria-label="Right stock symbol"
          className="h-12 rounded-xl border border-terminal-border bg-[#07111f] px-4 text-base text-terminal-text outline-none transition focus:border-terminal-accent"
          onChange={(event) => {
            setRight(event.target.value);
            if (error) {
              setError("");
            }
          }}
          placeholder="Right symbol, e.g. MSFT"
          value={right}
        />
        <button
          className="h-12 rounded-xl bg-terminal-accent px-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#04110e] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Loading..." : "Compare"}
        </button>
      </form>
      {error ? <p className="mt-3 text-sm text-terminal-danger">{error}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-terminal-muted">
        {SAMPLE_PAIRS.map(([leftSymbol, rightSymbol]) => (
          <button
            className="rounded-full border border-terminal-border px-3 py-1 transition hover:border-terminal-accent hover:text-terminal-text"
            key={`${leftSymbol}-${rightSymbol}`}
            onClick={() => {
              setLeft(leftSymbol);
              setRight(rightSymbol);
              setError("");
            }}
            type="button"
          >
            {leftSymbol} vs {rightSymbol}
          </button>
        ))}
      </div>
    </div>
  );
}
