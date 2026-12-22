export function PageSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="card space-y-3">
      <span className="block h-6 w-2/3 animate-pulse rounded-lg bg-surface-2" />
      <span className="block h-4 w-full animate-pulse rounded-lg bg-surface-2" />
      <span className="block h-12 w-full animate-pulse rounded-xl bg-surface-2" />
    </div>
  );
}
