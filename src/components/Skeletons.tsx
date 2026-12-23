/** Skeleton placeholders shown while data "loads" (Phase 1 standard: skeletons everywhere). */
export function TeacherCardSkeleton() {
  return (
    <div className="card-surface rounded-2xl p-5" aria-hidden="true">
      <div className="flex items-start gap-4">
        <div className="skeleton h-16 w-16 rounded-full" />
        <div className="flex-1 space-y-2.5">
          <div className="skeleton h-4 w-2/5" />
          <div className="skeleton h-3 w-3/5" />
          <div className="skeleton h-3 w-1/3" />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <div className="skeleton h-6 w-20 rounded-full" />
        <div className="skeleton h-6 w-24 rounded-full" />
        <div className="skeleton h-6 w-16 rounded-full" />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-stone-900/10 pt-4 dark:border-white/10">
        <div className="skeleton h-4 w-28" />
        <div className="skeleton h-9 w-32 rounded-xl" />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10" aria-hidden="true">
      <div className="skeleton h-48 w-full rounded-3xl" />
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card-surface space-y-4 rounded-2xl p-6 lg:col-span-2">
          <div className="skeleton h-5 w-1/3" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-11/12" />
          <div className="skeleton h-3 w-4/5" />
          <div className="skeleton mt-6 h-5 w-1/4" />
          <div className="skeleton h-3 w-3/4" />
          <div className="skeleton h-3 w-2/3" />
        </div>
        <div className="card-surface space-y-4 rounded-2xl p-6">
          <div className="skeleton h-5 w-1/2" />
          <div className="skeleton h-24 w-full rounded-2xl" />
          <div className="skeleton h-11 w-full rounded-xl" />
          <div className="skeleton h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function AdminTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-11 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function StatSkeleton() {
  return <div className="skeleton h-28 w-full rounded-2xl" aria-hidden="true" />;
}
