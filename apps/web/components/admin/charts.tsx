'use client';

import * as React from 'react';
import { cn } from '@platform/ui';

export interface DailyPoint {
  /** YYYY-MM-DD */
  date: string;
  value: number;
}

const dayShort = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dayLong = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const fmtDay = (d: string, long = false) => (long ? dayLong : dayShort).format(new Date(`${d}T00:00:00Z`));

/** Clean axis steps (1, 2, 2.5, 5 × 10^n), integer counts only. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1, 2, 3, 4].slice(0, count + 1);
  const raw = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = Math.max(1, Math.ceil([1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

/* ------------------------------------------------------------------ */
/* Sparkline (stat tiles): one hue, area wash, end dot, no axes        */
/* ------------------------------------------------------------------ */

export function Sparkline({
  values,
  strokeClass = 'stroke-indigo-500',
  fillClass = 'fill-indigo-500/10',
  dotClass = 'bg-indigo-500',
  label,
}: {
  values: number[];
  strokeClass?: string;
  fillClass?: string;
  dotClass?: string;
  label: string;
}) {
  const n = values.length;
  if (n < 2) return null;
  const max = Math.max(...values, 1);
  const y = (v: number) => 90 - (v / max) * 78;
  const line = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${i},${y(v).toFixed(2)}`).join(' ');
  const area = `${line} L${n - 1},100 L0,100 Z`;
  const last = values[n - 1]!;
  return (
    <div className="relative h-full w-full" role="img" aria-label={label}>
      <svg viewBox={`0 0 ${n - 1} 100`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={area} className={fillClass} />
        <path d={line} fill="none" className={strokeClass} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        className={cn('absolute right-0 h-2 w-2 -translate-y-1/2 translate-x-1/2 rounded-full ring-2 ring-white dark:ring-zinc-900', dotClass)}
        style={{ top: `${y(last)}%` }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Area chart with crosshair tooltip                                   */
/* ------------------------------------------------------------------ */

export function AreaChart({
  data,
  seriesLabel,
  strokeClass,
  fillClass,
  dotClass,
  height = 240,
}: {
  data: DailyPoint[];
  seriesLabel: string;
  strokeClass: string;
  fillClass: string;
  dotClass: string;
  height?: number;
}) {
  const [active, setActive] = React.useState<number | null>(null);
  const plotRef = React.useRef<HTMLDivElement>(null);
  const n = data.length;
  const ticks = niceTicks(Math.max(0, ...data.map((d) => d.value)));
  const top = ticks[ticks.length - 1] || 1;
  const yPct = (v: number) => 100 - (v / top) * 100;
  const xPct = (i: number) => (n > 1 ? (i / (n - 1)) * 100 : 50);

  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${i},${yPct(d.value).toFixed(3)}`).join(' ');
  const area = `${line} L${n - 1},100 L0,100 Z`;

  const labelCount = Math.min(n, n <= 7 ? 7 : 6);
  const labelIdx = Array.from({ length: labelCount }, (_, k) => Math.round((k * (n - 1)) / Math.max(1, labelCount - 1)));

  const pick = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || n === 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setActive(Math.round(ratio * (n - 1)));
  };

  const point = active !== null ? data[active] : null;

  return (
    <div className="select-none">
      <div className="flex gap-3">
        <div className="relative w-8 flex-none text-right text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500" style={{ height }}>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${yPct(t)}%` }}>
              {t.toLocaleString()}
            </span>
          ))}
        </div>

        <div
          ref={plotRef}
          className="relative flex-1 cursor-crosshair rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          style={{ height }}
          tabIndex={0}
          role="img"
          aria-label={`${seriesLabel} per day, ${fmtDay(data[0]?.date ?? '')} to ${fmtDay(data[n - 1]?.date ?? '')}. Use arrow keys to read values.`}
          onPointerMove={(e) => pick(e.clientX)}
          onPointerDown={(e) => pick(e.clientX)}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') setActive((a) => Math.min(n - 1, (a ?? -1) + 1));
            else if (e.key === 'ArrowLeft') setActive((a) => Math.max(0, (a ?? n) - 1));
            else if (e.key === 'Escape') setActive(null);
          }}
        >
          {ticks.map((t) => (
            <div key={t} aria-hidden className="absolute inset-x-0 h-px bg-zinc-100 dark:bg-zinc-800" style={{ top: `${yPct(t)}%` }} />
          ))}

          <svg viewBox={`0 0 ${Math.max(1, n - 1)} 100`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <path d={area} className={fillClass} />
            <path d={line} fill="none" className={strokeClass} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {point && active !== null && (
            <>
              <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-zinc-300 dark:bg-zinc-600" style={{ left: `${xPct(active)}%` }} />
              <span
                aria-hidden
                className={cn('pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white dark:ring-zinc-900', dotClass)}
                style={{ left: `${xPct(active)}%`, top: `${yPct(point.value)}%` }}
              />
              <div
                role="status"
                className={cn(
                  'pointer-events-none absolute top-2 z-10 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-lg shadow-zinc-950/5 dark:border-zinc-700 dark:bg-zinc-900',
                  xPct(active) > 70 ? '-translate-x-[calc(100%+12px)]' : 'translate-x-3'
                )}
                style={{ left: `${xPct(active)}%` }}
              >
                <div className="text-base font-semibold tabular-nums text-zinc-900 dark:text-white">{point.value.toLocaleString()}</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className={cn('inline-block h-0.5 w-3 rounded-full', dotClass)} />
                  {seriesLabel} · {fmtDay(point.date, true)}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="relative ml-11 mt-2 h-4 text-[11px] text-zinc-400 dark:text-zinc-500">
        {labelIdx.map((i, k) => {
          const edge = k === 0 || k === labelIdx.length - 1;
          const middle = k === Math.floor((labelIdx.length - 1) / 2);
          return (
          <span
            key={i}
            className={cn(
              'absolute whitespace-nowrap',
              k === 0 ? '' : k === labelIdx.length - 1 ? '-translate-x-full' : '-translate-x-1/2',
              // Phones: first, middle and last only, so labels never collide.
              !edge && !middle && 'hidden sm:block'
            )}
            style={{ left: `${xPct(i)}%` }}
          >
            {fmtDay(data[i]!.date)}
          </span>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented control                                                   */
/* ------------------------------------------------------------------ */

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800/80">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'h-7 rounded-md px-2.5 text-xs font-medium transition-all',
              on
                ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-950/5 dark:bg-zinc-700 dark:text-white dark:ring-white/5'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented bar: one whole split into parts, legend always visible     */
/* ------------------------------------------------------------------ */

export function SegmentedBar({
  segments,
}: {
  segments: { key: string; label: React.ReactNode; value: number; colorClass: string; href?: string }[];
}) {
  const [hover, setHover] = React.useState<string | null>(null);
  const total = segments.reduce((s, x) => s + x.value, 0);
  const pct = (v: number) => (total ? Math.round((v / total) * 100) : 0);
  return (
    <div className="space-y-4">
      <div className="flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full bg-transparent" aria-hidden>
        {total === 0 ? (
          <div className="h-full w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
        ) : (
          segments
            .filter((s) => s.value > 0)
            .map((s) => (
              <div
                key={s.key}
                className={cn('h-full min-w-[4px] transition-opacity first:rounded-l-full last:rounded-r-full', s.colorClass, hover && hover !== s.key && 'opacity-35')}
                style={{ flexGrow: s.value, flexBasis: 0 }}
                onMouseEnter={() => setHover(s.key)}
                onMouseLeave={() => setHover(null)}
              />
            ))
        )}
      </div>
      <ul className="space-y-1">
        {segments.map((s) => (
          <li
            key={s.key}
            onMouseEnter={() => setHover(s.key)}
            onMouseLeave={() => setHover(null)}
            className={cn('-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors', hover === s.key && 'bg-zinc-50 dark:bg-zinc-800/60')}
          >
            <span className={cn('h-2.5 w-2.5 flex-none rounded-[3px]', s.colorClass)} aria-hidden />
            <span className="flex-1 text-zinc-600 dark:text-zinc-300">{s.label}</span>
            <span className="font-medium tabular-nums text-zinc-900 dark:text-zinc-100">{s.value.toLocaleString()}</span>
            <span className="w-10 text-right text-xs tabular-nums text-zinc-400 dark:text-zinc-500">{pct(s.value)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
