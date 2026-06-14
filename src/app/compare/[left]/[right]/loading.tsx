export default function CompareLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <section className="rounded-[28px] border border-terminal-border/80 bg-[#060c18]/80 px-5 py-7 shadow-glow sm:px-8">
        <div className="h-4 w-32 rounded-full bg-[#0f1b2d]" />
        <div className="mt-4 h-10 w-80 rounded-full bg-[#0f1b2d]" />
        <div className="mt-4 h-16 rounded-2xl bg-[#0f1b2d]" />
      </section>
      <section className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="panel rounded-2xl p-6" key={index}>
            <div className="h-4 w-24 rounded-full bg-[#0f1b2d]" />
            <div className="mt-4 h-24 rounded-2xl bg-[#0f1b2d]" />
          </div>
        ))}
      </section>
    </main>
  );
}
