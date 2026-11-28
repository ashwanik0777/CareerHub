import * as React from 'react';
import { cx } from '@/lib/cx';

export type TileState = 'ok' | 'warn' | 'fail' | 'idle' | 'loading';

const STATE: Record<TileState, { label: string; pill: string; dot: string }> = {
  ok: { label: 'Operational', pill: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400', dot: 'bg-emerald-500' },
  warn: { label: 'Attention', pill: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400', dot: 'bg-amber-500' },
  fail: { label: 'Problem', pill: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400', dot: 'bg-red-500' },
  idle: { label: 'Idle', pill: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400', dot: 'bg-zinc-400' },
  loading: { label: 'Checking', pill: 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400', dot: 'bg-zinc-300 animate-pulse' },
};

/** One status check: icon, name, state pill (icon-free text + dot, never colour alone) and a value line. */
export function StatusTile({
  icon,
  title,
  state,
  value,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  state: TileState;
  value: React.ReactNode;
  action?: React.ReactNode;
}) {
  const s = STATE[state];
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-zinc-200/80 bg-white p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{icon}</span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-900 dark:text-white">{title}</span>
        {action}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm text-zinc-600 dark:text-zinc-300">{value}</span>
        <span className={cx('inline-flex flex-none items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium', s.pill)}>
          <span className={cx('h-1.5 w-1.5 rounded-full', s.dot)} />
          {s.label}
        </span>
      </div>
    </div>
  );
}
