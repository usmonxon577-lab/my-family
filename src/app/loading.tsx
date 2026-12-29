export default function Loading() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 lg:px-8">
      <div className="h-64 animate-pulse rounded-3xl border border-[var(--mf-border)] bg-[var(--mf-surface)]/50" />
      <div className="grid gap-6 md:grid-cols-3">
        <div className="h-44 animate-pulse rounded-3xl border border-[var(--mf-border)] bg-[var(--mf-surface)]/40" />
        <div className="h-44 animate-pulse rounded-3xl border border-[var(--mf-border)] bg-[var(--mf-surface)]/40" />
        <div className="h-44 animate-pulse rounded-3xl border border-[var(--mf-border)] bg-[var(--mf-surface)]/40" />
      </div>
    </div>
  );
}
