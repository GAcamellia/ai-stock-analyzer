export default function DataStatusBanner({
  message,
}: {
  message: string;
}) {
  return (
    <section className="rounded-2xl border border-terminal-warning/30 bg-terminal-warning/10 px-4 py-3 text-sm text-terminal-text">
      <p className="font-medium text-terminal-warning">Data Note</p>
      <p className="mt-1 leading-6 text-terminal-muted">{message}</p>
    </section>
  );
}
