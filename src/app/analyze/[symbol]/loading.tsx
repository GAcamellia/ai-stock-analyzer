function LoadingCard() {
  return <div className="panel h-[112px] animate-pulse rounded-2xl bg-[#08111f]" />;
}

export default function LoadingAnalyzePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <section className="rounded-[28px] border border-terminal-border/80 bg-[#060c18]/80 px-5 py-7 shadow-glow sm:px-8">
        <div className="h-4 w-24 animate-pulse rounded bg-terminal-border" />
        <div className="mt-4 h-10 w-72 animate-pulse rounded bg-terminal-border/80" />
        <div className="mt-3 h-4 w-40 animate-pulse rounded bg-terminal-border/70" />
      </section>

      <section className="metric-grid">
        <LoadingCard />
        <LoadingCard />
        <LoadingCard />
        <LoadingCard />
      </section>

      <section className="grid gap-4 lg:grid-cols-4">
        <LoadingCard />
        <LoadingCard />
        <LoadingCard />
        <LoadingCard />
      </section>

      <div className="panel h-[360px] animate-pulse rounded-2xl bg-[#08111f]" />
      <div className="panel h-[360px] animate-pulse rounded-2xl bg-[#08111f]" />
      <div className="panel h-[260px] animate-pulse rounded-2xl bg-[#08111f]" />
    </main>
  );
}
