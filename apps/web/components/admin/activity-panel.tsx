'use client';

import * as React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '@platform/ui';
import { AreaChart, Segmented, fmtDay, type DailyPoint } from '@/components/admin/charts';

type Metric = 'signups' | 'signins';
type Range = 7 | 30 | 90;

const SERIES: Record<Metric, { label: string; stroke: string; fill: string; dot: string }> = {
  signups: { label: 'Sign-ups', stroke: 'stroke-indigo-500', fill: 'fill-indigo-500/10', dot: 'bg-indigo-500' },
  signins: { label: 'Sign-ins', stroke: 'stroke-teal-600', fill: 'fill-teal-600/10', dot: 'bg-teal-600' },
};

/**
 * Activity chart. Receives 180 days per series (so 90-day ranges can be
 * compared with the 90 days before) and slices on the client: switching
 * metric or range never refetches.
 */
export function ActivityPanel({ signups, signIns }: { signups: DailyPoint[]; signIns: DailyPoint[] }) {
  const [metric, setMetric] = React.useState<Metric>('signups');
  const [range, setRange] = React.useState<Range>(30);

  const all = metric === 'signups' ? signups : signIns;
  const current = all.slice(-range);
  const previous = all.slice(-range * 2, -range);
  const total = current.reduce((s, d) => s + d.value, 0);
  const prevTotal = previous.reduce((s, d) => s + d.value, 0);
  const change = prevTotal === 0 ? (total === 0 ? 0 : null) : Math.round(((total - prevTotal) / prevTotal) * 100);
  const s = SERIES[metric];

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Activity</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented<Metric>
            label="Metric"
            value={metric}
            onChange={setMetric}
            options={[
              { value: 'signups', label: 'Sign-ups' },
              { value: 'signins', label: 'Sign-ins' },
            ]}
          />
          <Segmented<Range>
            label="Range"
            value={range}
            onChange={setRange}
            options={[
              { value: 7, label: '7D' },
              { value: 30, label: '30D' },
              { value: 90, label: '90D' },
            ]}
          />
        </div>
      </div>

      <div className="flex items-end gap-3 px-5 pb-2 pt-4">
        <span className="text-3xl font-semibold leading-none tracking-tight tabular-nums text-zinc-900 dark:text-white">{total.toLocaleString()}</span>
        <span
          title={`Compared with the previous ${range} days (${prevTotal.toLocaleString()})`}
          className={cn(
            'mb-0.5 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium',
            change === null || change > 0
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
              : change < 0
                ? 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
          )}
        >
          {change === null ? (
            <>
              <ArrowUpRight className="h-3 w-3" /> New
            </>
          ) : change > 0 ? (
            <>
              <ArrowUpRight className="h-3 w-3" /> {change}%
            </>
          ) : change < 0 ? (
            <>
              <ArrowDownRight className="h-3 w-3" /> {Math.abs(change)}%
            </>
          ) : (
            <>
              <Minus className="h-3 w-3" /> 0%
            </>
          )}
        </span>
      </div>

      <div className="flex-1 px-5 pb-4 pt-3">
        <AreaChart key={`${metric}-${range}`} data={current} seriesLabel={s.label} strokeClass={s.stroke} fillClass={s.fill} dotClass={s.dot} height={290} />
      </div>

      <details className="border-t border-zinc-100 px-5 py-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <summary className="cursor-pointer select-none font-medium hover:text-zinc-800 dark:hover:text-zinc-200">View as table</summary>
        <div className="mt-3 max-h-56 overflow-y-auto rounded-lg ring-1 ring-zinc-200 dark:ring-zinc-800">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 text-right font-medium">{s.label}</th>
              </tr>
            </thead>
            <tbody>
              {[...current].reverse().map((d) => (
                <tr key={d.date} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-3 py-1.5">{fmtDay(d.date, true)}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums text-zinc-800 dark:text-zinc-200">{d.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
