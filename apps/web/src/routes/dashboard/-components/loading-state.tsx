export function LoadingState() {
  return (
    <div className="space-y-3" role="status">
      <span className="sr-only">Loading…</span>
      {[0, 1, 2].map((row) => (
        <div aria-hidden="true" className="h-20 animate-pulse rounded-xl border bg-background" key={row} />
      ))}
    </div>
  );
}
