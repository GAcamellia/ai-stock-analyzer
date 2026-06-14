"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

const SAMPLE_SYMBOLS = ["AAPL", "NVDA", "MSFT", "TSLA", "META", "SPY", "QQQ", "600519", "000001", "0700.HK"];
const SYMBOL_PATTERN = /^[A-Z0-9.-]+$/;

export default function SearchBar({ initialSymbol = "" }: { initialSymbol?: string }) {
  const router = useRouter();
  const [symbol, setSymbol] = useState(initialSymbol);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextSymbol = symbol.trim().toUpperCase();
    if (!nextSymbol) {
      setError("Please enter a stock symbol.");
      return;
    }

    if (!SYMBOL_PATTERN.test(nextSymbol)) {
      setError("Use letters, numbers, dots, or dashes only.");
      return;
    }

    setError("");
    startTransition(() => {
      router.push(`/analyze/${encodeURIComponent(nextSymbol)}`);
    });
  };

  return (
    <div className="panel rounded-2xl p-4 sm:p-6">
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
        <input
          aria-label="Stock symbol"
          className="h-12 flex-1 rounded-xl border border-terminal-border bg-[#07111f] px-4 text-base text-terminal-text outline-none transition focus:border-terminal-accent"
          onChange={(event) => {
            setSymbol(event.target.value);
            if (error) {
              setError("");
            }
          }}
          placeholder="Enter stock symbol, e.g. AAPL"
          value={symbol}
        />
        <button
          className="h-12 rounded-xl bg-terminal-accent px-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#04110e] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Loading..." : "Analyze"}
        </button>
      </form>
      {error ? <p className="mt-3 text-sm text-terminal-danger">{error}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-terminal-muted">
        {SAMPLE_SYMBOLS.map((item) => (
          <button
            className="rounded-full border border-terminal-border px-3 py-1 transition hover:border-terminal-accent hover:text-terminal-text"
            key={item}
            onClick={() => {
              setSymbol(item);
              setError("");
            }}
            type="button"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
