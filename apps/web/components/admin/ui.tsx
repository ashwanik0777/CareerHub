import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { cx } from '@/lib/cx';

/* ================================================================== */
/* Buttons (class strings, usable from server and client components)   */
/* ================================================================== */

const btnBase =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-900 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]';

export const btn = {
  primary: cx(btnBase, 'h-9 px-3.5 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400'),
  secondary: cx(
    btnBase,
    'h-9 px-3.5 bg-white text-zinc-800 shadow-sm ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50 hover:ring-zinc-300 dark:bg-zinc-800/60 dark:text-zinc-100 dark:ring-zinc-700 dark:hover:bg-zinc-800 dark:hover:ring-zinc-600'
  ),
  ghost: cx(btnBase, 'h-9 px-3 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'),
  danger: cx(btnBase, 'h-9 px-3.5 bg-red-600 text-white shadow-sm shadow-red-600/20 hover:bg-red-500'),
  dangerOutline: cx(
    btnBase,
    'h-9 px-3.5 bg-white text-red-600 ring-1 ring-inset ring-red-200 hover:bg-red-50 dark:bg-transparent dark:text-red-400 dark:ring-red-500/30 dark:hover:bg-red-500/10'
  ),
  icon: cx(btnBase, 'h-9 w-9 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'),
  iconSm: cx(btnBase, 'h-8 w-8 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'),
};

export const field =
  'h-9 w-full rounded-lg border-0 bg-white px-3 text-sm text-zinc-900 shadow-sm ring-1 ring-inset ring-zinc-200 transition placeholder:text-zinc-400 hover:ring-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 dark:bg-zinc-900 dark:text-white dark:ring-zinc-700 dark:hover:ring-zinc-600 dark:focus:ring-indigo-500';

/* ================================================================== */
/* Layout                                                              */
/* ================================================================== */

export function PageHeader({ title, actions, leading }: { title: React.ReactNode; actions?: React.ReactNode; leading?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        {leading}
        <h1 className="truncate text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export const cardClass =
  'min-w-0 rounded-xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_0_rgb(0_0_0/0.03)] dark:border-zinc-800 dark:bg-zinc-900/50 dark:shadow-none';

export function Card({
  title,
  icon,
  actions,
  children,
  className,
  bodyClassName,
  flush,
}: {
  title?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** No body padding (tables, lists that run edge to edge). */
  flush?: boolean;
}) {
  return (
    <section className={cx(cardClass, className)}>
      {(title || actions) && (
        <header
          className={cx(
            'flex min-h-[52px] items-center justify-between gap-3 px-5',
            flush ? 'border-b border-zinc-100 py-3 dark:border-zinc-800' : 'pt-4'
          )}
        >
          {title && (
            <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
              {icon && <span className="text-zinc-400 dark:text-zinc-500">{icon}</span>}
              <span className="truncate">{title}</span>
            </h2>
          )}
          {actions && <div className="flex flex-none items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cx(flush ? '' : 'p-5', !flush && (title || actions) ? 'pt-4' : '', bodyClassName)}>{children}</div>
    </section>
  );
}

/* ================================================================== */
/* KPI card                                                            */
/* ================================================================== */

export type ChipTone = 'up' | 'down' | 'neutral' | 'warn' | 'good';

export function Chip({ tone = 'neutral', children, title }: { tone?: ChipTone; children: React.ReactNode; title?: string }) {
  const tones: Record<ChipTone, string> = {
    up: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    good: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    down: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
    warn: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
    neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
  };
  return (
    <span title={title} className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium', tones[tone])}>
      {children}
    </span>
  );
}

export function StatCard({
  href,
  label,
  value,
  chip,
  visual,
}: {
  href: string;
  label: string;
  value: React.ReactNode;
  chip?: React.ReactNode;
  /** Sparkline or icon shown bottom-right. */
  visual?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cx(
        cardClass,
        'group relative block p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md hover:shadow-zinc-950/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:border-zinc-700 dark:hover:shadow-black/30'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
        <ArrowUpRight className="h-4 w-4 flex-none text-zinc-300 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-zinc-500 group-hover:opacity-100 dark:text-zinc-600 dark:group-hover:text-zinc-400" />
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <div className="text-[28px] font-semibold leading-none tracking-tight text-zinc-900 tabular-nums dark:text-white">{value}</div>
          {chip}
        </div>
        {visual && <div className="hidden h-10 w-24 flex-none sm:block">{visual}</div>}
      </div>
    </Link>
  );
}

/* ================================================================== */
/* Tabs rendered as links (server-side, no client JS)                  */
/* ================================================================== */

export function LinkTabs({
  tabs,
  className,
}: {
  tabs: { label: string; href: string; active: boolean; count?: number }[];
  className?: string;
}) {
  return (
    <nav className={cx('flex gap-1 overflow-x-auto', className)} aria-label="Tabs">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          scroll={false}
          aria-current={t.active ? 'page' : undefined}
          className={cx(
            'relative inline-flex h-9 flex-none items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
            t.active
              ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white'
              : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100'
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span
              className={cx(
                'rounded-md px-1.5 py-px text-xs tabular-nums',
                t.active ? 'bg-white text-zinc-700 shadow-sm dark:bg-zinc-700 dark:text-zinc-100' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
              )}
            >
              {t.count.toLocaleString()}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

/* ================================================================== */
/* Tables                                                              */
/* ================================================================== */

export const th =
  'h-10 px-4 text-left text-xs font-medium text-zinc-500 whitespace-nowrap first:pl-5 last:pr-5 dark:text-zinc-400';
export const td = 'px-4 py-3 text-sm text-zinc-700 align-middle first:pl-5 last:pr-5 dark:text-zinc-300';
export const tr = 'border-t border-zinc-100 transition-colors hover:bg-zinc-50/70 dark:border-zinc-800/70 dark:hover:bg-white/[0.02]';

export function TableShell({ children, minWidth = 720 }: { children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="bg-zinc-50/70 dark:bg-white/[0.02]">
      <tr>{children}</tr>
    </thead>
  );
}

export function EmptyState({ icon, title, action }: { icon: React.ReactNode; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">{icon}</span>
      <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{title}</p>
      {action}
    </div>
  );
}

export function EmptyRow({ colSpan, icon, title }: { colSpan: number; icon: React.ReactNode; title: string }) {
  return (
    <tr>
      <td colSpan={colSpan}>
        <EmptyState icon={icon} title={title} />
      </td>
    </tr>
  );
}

/* ================================================================== */
/* Badges & avatar                                                     */
/* ================================================================== */

export function Badge({ className, children, dot }: { className: string; children: React.ReactNode; dot?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset', className)}>
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full', dot)} />}
      {children}
    </span>
  );
}

const ROLE_STYLE: Record<string, string> = {
  SUPERADMIN: 'bg-violet-50 text-violet-700 ring-violet-600/15 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/20',
  ADMIN: 'bg-indigo-50 text-indigo-700 ring-indigo-600/15 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20',
  MODERATOR: 'bg-sky-50 text-sky-700 ring-sky-600/15 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20',
  USER: 'bg-zinc-50 text-zinc-600 ring-zinc-500/15 dark:bg-zinc-800/60 dark:text-zinc-300 dark:ring-zinc-400/15',
};
export const ROLE_TEXT: Record<string, string> = {
  SUPERADMIN: 'Super admin',
  ADMIN: 'Admin',
  MODERATOR: 'Moderator',
  USER: 'User',
};

export function RoleBadge({ role }: { role: string }) {
  return <Badge className={ROLE_STYLE[role] ?? ROLE_STYLE.USER!}>{ROLE_TEXT[role] ?? role}</Badge>;
}

export function StatusBadge({ suspended }: { suspended: boolean }) {
  return suspended ? (
    <Badge dot="bg-red-500" className="bg-red-50 text-red-700 ring-red-600/15 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/20">
      Suspended
    </Badge>
  ) : (
    <Badge dot="bg-emerald-500" className="bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20">
      Active
    </Badge>
  );
}

export function PlanBadge({ tier }: { tier?: string | null }) {
  const t = tier ?? 'FREE';
  const style =
    t === 'ENTERPRISE'
      ? 'bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20'
      : t === 'PRO'
        ? 'bg-indigo-50 text-indigo-700 ring-indigo-600/15 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20'
        : 'bg-zinc-50 text-zinc-600 ring-zinc-500/15 dark:bg-zinc-800/60 dark:text-zinc-400 dark:ring-zinc-400/15';
  return <Badge className={style}>{t.charAt(0) + t.slice(1).toLowerCase()}</Badge>;
}

const AVATAR_TONES = [
  'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
  'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
];

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join('') || '?'
  );
}

export function avatarTone(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]!;
}

export function UserAvatar({ name, seed, size = 'md' }: { name: string; seed: string; size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' }) {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-7 w-7 text-[11px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-16 w-16 text-lg',
  };
  return (
    <span className={cx('inline-flex flex-none select-none items-center justify-center rounded-full font-semibold', avatarTone(seed), sizes[size])} aria-hidden>
      {initials(name)}
    </span>
  );
}

/* ================================================================== */
/* Key / value list                                                    */
/* ================================================================== */

export function DetailList({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {items.map((it) => (
        <div key={it.label} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
          <dt className="text-sm text-zinc-500 dark:text-zinc-400">{it.label}</dt>
          <dd className="min-w-0 truncate text-right text-sm font-medium text-zinc-900 dark:text-zinc-100">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ================================================================== */
/* Pagination (links keep the current filters)                         */
/* ================================================================== */

export function Pagination({
  page,
  pageSize,
  total,
  basePath,
  params,
}: {
  page: number;
  pageSize: number;
  total: number;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
    if (p > 1) qs.set('page', String(p));
    const s = qs.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const disabled = 'pointer-events-none opacity-40';
  return (
    <div className="flex items-center justify-between gap-4 border-t border-zinc-100 px-5 py-3 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
      <span className="tabular-nums">
        {total === 0 ? 'No results' : (
          <>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">{from.toLocaleString()}–{to.toLocaleString()}</span> of{' '}
            <span className="font-medium text-zinc-900 dark:text-zinc-100">{total.toLocaleString()}</span>
          </>
        )}
      </span>
      <div className="flex items-center gap-1.5">
        <Link href={href(page - 1)} scroll={false} className={cx(btn.secondary, 'h-8 px-2.5', page <= 1 && disabled)} aria-disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <span className="min-w-[3.5rem] text-center tabular-nums">
          {page} / {pages}
        </span>
        <Link href={href(page + 1)} scroll={false} className={cx(btn.secondary, 'h-8 px-2.5', page >= pages && disabled)} aria-disabled={page >= pages} aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Formatting                                                          */
/* ================================================================== */

const TZ = 'Asia/Kolkata';

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: TZ });
}

export function formatDay(date: Date | string | null | undefined): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: TZ });
}

export function relativeTime(date: Date | string | null | undefined): string {
  if (!date) return 'Never';
  const s = Math.round((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 45) return 'Just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return formatDay(date);
}

/** Relative time with the exact timestamp on hover. */
export function TimeAgo({ date }: { date: Date | string | null | undefined }) {
  if (!date) return <span className="text-zinc-400">Never</span>;
  return (
    <time dateTime={new Date(date).toISOString()} title={formatDateTime(date)} className="whitespace-nowrap">
      {relativeTime(date)}
    </time>
  );
}

export function describeUserAgent(ua: string | null | undefined): string {
  if (!ua) return 'Unknown device';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : /curl\//.test(ua) ? 'curl' : /node/i.test(ua) ? 'Script' : 'Browser';
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
  return os ? `${browser} · ${os}` : browser;
}

export function actionLabel(action: string): string {
  const s = action.toLowerCase().replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
