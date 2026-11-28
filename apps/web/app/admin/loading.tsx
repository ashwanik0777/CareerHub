/** Shown instantly while an admin page streams in. */
export default function AdminLoading() {
  const bar = 'animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800/70';
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="flex items-center justify-between">
        <div className={`${bar} h-7 w-48`} />
        <div className={`${bar} h-9 w-28 rounded-lg`} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-4 rounded-xl border border-zinc-200/80 p-5 dark:border-zinc-800">
            <div className={`${bar} h-4 w-24`} />
            <div className={`${bar} h-7 w-16`} />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-zinc-200/80 p-5 dark:border-zinc-800">
        <div className={`${bar} mb-6 h-4 w-32`} />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={`${bar} h-9 w-full`} />
          ))}
        </div>
      </div>
    </div>
  );
}
