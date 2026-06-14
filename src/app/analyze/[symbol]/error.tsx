"use client";

import Link from "next/link";

export default function AnalyzeError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <section className="panel w-full rounded-[28px] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.24em] text-terminal-warning">Analysis Error</p>
        <h1 className="mt-4 text-3xl font-semibold text-terminal-text">We could not finish this stock analysis.</h1>
        <p className="mt-4 text-sm leading-7 text-terminal-muted">{error.message}</p>
        <p className="mt-2 text-sm leading-7 text-terminal-muted">
          Market data providers can occasionally respond slowly or return incomplete data for some tickers.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            className="h-11 rounded-xl bg-terminal-accent px-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#04110e]"
            onClick={reset}
            type="button"
          >
            Retry
          </button>
          <Link
            className="inline-flex h-11 items-center justify-center rounded-xl border border-terminal-border px-5 text-sm font-semibold uppercase tracking-[0.18em] text-terminal-text"
            href="/"
          >
            Back Home
          </Link>
        </div>
      </section>
    </main>
  );
}
