'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CalendarDays, ChevronDown, Search, X } from 'lucide-react';
import { cn } from '@platform/ui';
import { Menu, MenuItem, MenuLabel } from '@/components/ui/menu';

/**
 * Filters live in the URL, so every view is linkable and the server
 * component does the querying (no client-side data fetching).
 */
function useUrlState() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = React.useTransition();

  const push = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v) next.set(k, v);
        else next.delete(k);
      }
      next.delete('page'); // any filter change starts from page 1
      const qs = next.toString();
      startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [params, pathname, router]
  );

  return { params, push, pending, pathname, router, startTransition };
}

export function SearchFilter({ placeholder, className }: { placeholder: string; className?: string }) {
  const { params, push, pending } = useUrlState();
  const urlQ = params.get('q') ?? '';
  const [q, setQ] = React.useState(urlQ);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => setQ(urlQ), [urlQ]);
  React.useEffect(() => {
    if (q.trim() === urlQ) return;
    const t = setTimeout(() => push({ q: q.trim() || null }), 300);
    return () => clearTimeout(t);
  }, [q, urlQ, push]);

  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
      <input
        ref={inputRef}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && q) {
            e.stopPropagation();
            setQ('');
          }
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-lg border-0 bg-white pl-9 pr-9 text-sm text-zinc-900 shadow-sm ring-1 ring-inset ring-zinc-200 transition placeholder:text-zinc-400 hover:ring-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-zinc-900 dark:text-white dark:ring-zinc-700 dark:hover:ring-zinc-600 [&::-webkit-search-cancel-button]:hidden"
      />
      {pending ? (
        <span className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin rounded-full border-2 border-zinc-200 border-t-indigo-500 dark:border-zinc-700" />
      ) : (
        q && (
          <button
            type="button"
            onClick={() => {
              setQ('');
              inputRef.current?.focus();
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )
      )}
    </div>
  );
}

export function SelectFilter({
  name,
  label,
  options,
  defaultLabel,
  menuClassName,
}: {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  /** Shown when no value is selected, e.g. "All roles". */
  defaultLabel: string;
  menuClassName?: string;
}) {
  const { params, push } = useUrlState();
  const value = params.get(name) ?? '';
  const current = options.find((o) => o.value === value);
  return (
    <Menu
      align="start"
      menuClassName={menuClassName}
      triggerLabel={`${label}: ${current?.label ?? defaultLabel}`}
      triggerClassName={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium shadow-sm ring-1 ring-inset transition-colors',
        current
          ? 'bg-indigo-50 text-indigo-700 ring-indigo-200 hover:bg-indigo-100/70 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30'
          : 'bg-white text-zinc-700 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-zinc-800'
      )}
      trigger={
        <>
          <span className={current ? '' : 'text-zinc-500 dark:text-zinc-400'}>{label}</span>
          {current && <span className="font-semibold">{current.label}</span>}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </>
      }
    >
      <MenuLabel>{label}</MenuLabel>
      <MenuItem checked={!current} onSelect={() => push({ [name]: null })}>
        {defaultLabel}
      </MenuItem>
      {options.map((o) => (
        <MenuItem key={o.value} checked={o.value === value} onSelect={() => push({ [name]: o.value })}>
          {o.label}
        </MenuItem>
      ))}
    </Menu>
  );
}

export function DateRangeFilter() {
  const { params, push } = useUrlState();
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const cls =
    'h-9 rounded-lg border-0 bg-white px-2.5 text-sm text-zinc-700 shadow-sm ring-1 ring-inset ring-zinc-200 hover:ring-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700 dark:[color-scheme:dark]';
  return (
    <div className="flex items-center gap-1.5">
      <CalendarDays className="h-4 w-4 text-zinc-400" aria-hidden />
      <input type="date" aria-label="From date" className={cls} value={from} max={to || undefined} onChange={(e) => push({ from: e.target.value || null })} />
      <span className="text-xs text-zinc-400">to</span>
      <input type="date" aria-label="To date" className={cls} value={to} min={from || undefined} onChange={(e) => push({ to: e.target.value || null })} />
    </div>
  );
}

/** "Clear" appears only when one of the given params is set. */
export function ClearFilters({ names }: { names: string[] }) {
  const { params, router, pathname, startTransition } = useUrlState();
  const keep = new URLSearchParams();
  let active = false;
  params.forEach((v, k) => {
    if (names.includes(k)) active = true;
    else if (k !== 'page') keep.set(k, v);
  });
  if (!active) return null;
  const qs = keep.toString();
  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }))}
      className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
    >
      <X className="h-3.5 w-3.5" /> Clear
    </button>
  );
}
