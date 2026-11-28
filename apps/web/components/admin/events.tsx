import * as React from 'react';
import Link from 'next/link';
import {
  Activity,
  BadgeCheck,
  Ban,
  CreditCard,
  Download,
  KeyRound,
  LogIn,
  Megaphone,
  Pencil,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCog,
  UserPlus,
  Wrench,
  LogOut,
  Mail,
  type LucideIcon,
} from 'lucide-react';
import { ROLE_TEXT } from '@/components/admin/ui';
import { cx } from '@/lib/cx';

export interface EventPerson {
  id: string;
  name: string;
  email: string;
}

export interface AuditEvent {
  id: string;
  action: string;
  createdAt: Date;
  details: string | null;
  actor: EventPerson | null;
  target: EventPerson | null;
  targetId: string | null;
}

type Tone = 'green' | 'red' | 'amber' | 'indigo' | 'zinc';

const TONE: Record<Tone, string> = {
  green: 'bg-emerald-50 text-emerald-600 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-400/20',
  red: 'bg-red-50 text-red-600 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-400/20',
  amber: 'bg-amber-50 text-amber-600 ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-400/20',
  indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-600/10 dark:bg-indigo-500/10 dark:text-indigo-400 dark:ring-indigo-400/20',
  zinc: 'bg-zinc-100 text-zinc-500 ring-zinc-500/10 dark:bg-zinc-800 dark:text-zinc-400 dark:ring-zinc-400/15',
};

function parse(details: string | null): Record<string, unknown> {
  if (!details) return {};
  try {
    const v = JSON.parse(details);
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : { note: String(v) };
  } catch {
    return { note: details };
  }
}

const roleText = (r: unknown) => ROLE_TEXT[String(r)] ?? String(r);
const planText = (p: unknown) => {
  const s = String(p ?? '');
  return s.charAt(0) + s.slice(1).toLowerCase();
};

/** Icon + tone + sentence parts for an audit action. */
function describe(e: AuditEvent): { icon: LucideIcon; tone: Tone; verb: React.ReactNode; withTarget?: boolean; suffix?: React.ReactNode; extra?: string } {
  const d = parse(e.details);
  switch (e.action) {
    case 'USER_LOGGED_IN':
      return { icon: LogIn, tone: 'green', verb: 'signed in' };
    case 'USER_REGISTERED':
      return { icon: UserPlus, tone: 'green', verb: 'created an account' };
    case 'PASSWORD_CHANGED':
      return { icon: KeyRound, tone: 'amber', verb: 'changed their password' };
    case 'PASSWORD_RESET_REQUESTED':
      return { icon: Mail, tone: 'amber', verb: 'requested a password reset' };
    case 'PASSWORD_RESET':
      return { icon: KeyRound, tone: 'amber', verb: 'reset their password' };
    case 'LOGIN_BLOCKED_SUSPENDED':
      return { icon: ShieldAlert, tone: 'red', verb: 'tried to sign in while suspended' };
    case 'ADMIN_ROLE_CHANGED':
      return { icon: UserCog, tone: 'indigo', verb: 'changed the role of', withTarget: true, extra: `${roleText(d.from)} → ${roleText(d.to)}` };
    case 'ADMIN_PLAN_CHANGED':
      return { icon: CreditCard, tone: 'indigo', verb: 'changed the plan of', withTarget: true, extra: `${planText(d.from)} → ${planText(d.to)}` };
    case 'ADMIN_EMAIL_VERIFIED':
      return { icon: BadgeCheck, tone: 'indigo', verb: 'verified the email of', withTarget: true };
    case 'ADMIN_EMAIL_UNVERIFIED':
      return { icon: BadgeCheck, tone: 'zinc', verb: 'unverified the email of', withTarget: true };
    case 'ADMIN_USER_SUSPENDED':
      return { icon: Ban, tone: 'red', verb: 'suspended', withTarget: true, extra: d.reason ? `“${String(d.reason)}”` : undefined };
    case 'ADMIN_USER_REACTIVATED':
      return { icon: RotateCcw, tone: 'green', verb: 'reactivated', withTarget: true };
    case 'ADMIN_SESSIONS_REVOKED':
      return { icon: LogOut, tone: 'red', verb: 'signed out', withTarget: true, suffix: 'from all devices' };
    case 'ADMIN_SESSION_REVOKED':
      return { icon: LogOut, tone: 'red', verb: 'ended a session of', withTarget: true };
    case 'ADMIN_API_KEY_REVOKED':
      return { icon: KeyRound, tone: 'red', verb: 'revoked an API key of', withTarget: true, extra: d.key ? String(d.key) : undefined };
    case 'ADMIN_RESET_LINK_SENT':
      return { icon: Mail, tone: 'indigo', verb: 'sent a reset link to', withTarget: true };
    case 'ADMIN_PROFILE_UPDATED':
      return { icon: Pencil, tone: 'indigo', verb: 'renamed', withTarget: true, extra: d.from && d.to ? `${String(d.from)} → ${String(d.to)}` : undefined };
    case 'ADMIN_USER_CREATED':
      return { icon: UserPlus, tone: 'green', verb: 'created', withTarget: true, extra: d.role ? roleText(d.role) : undefined };
    case 'ADMIN_USER_DELETED':
      return { icon: Trash2, tone: 'red', verb: <>deleted <span className="font-medium text-zinc-900 dark:text-zinc-100">{String(d.email ?? 'an account')}</span></> };
    case 'ADMIN_ANNOUNCEMENT_SENT':
      return {
        icon: Megaphone,
        tone: 'indigo',
        verb: <>sent <span className="font-medium text-zinc-900 dark:text-zinc-100">{String(d.title ?? 'an announcement')}</span></>,
        extra: typeof d.recipients === 'number' ? `${d.recipients} recipient${d.recipients === 1 ? '' : 's'}` : undefined,
      };
    case 'ADMIN_USERS_EXPORTED':
      return { icon: Download, tone: 'zinc', verb: `exported ${typeof d.count === 'number' ? d.count : ''} users` };
    case 'ADMIN_AUDIT_EXPORTED':
      return { icon: Download, tone: 'zinc', verb: `exported ${typeof d.count === 'number' ? d.count : ''} audit entries` };
    case 'ADMIN_MAINTENANCE_RUN':
      return { icon: Wrench, tone: 'zinc', verb: 'cleaned up expired data' };
    case 'AI_PREDICTION_CORRECTED':
      return { icon: Sparkles, tone: 'amber', verb: 'corrected an autofill prediction' };
    case 'AI_PREDICTION_FEEDBACK':
      return { icon: Sparkles, tone: 'zinc', verb: 'confirmed an autofill prediction' };
    default:
      return {
        icon: e.action.startsWith('ADMIN_') ? ShieldCheck : Activity,
        tone: 'zinc',
        verb: e.action.toLowerCase().replace(/_/g, ' '),
      };
  }
}

function Person({ p, fallback }: { p: EventPerson | null; fallback: string }) {
  if (!p) return <span className="font-medium text-zinc-400 dark:text-zinc-500">{fallback}</span>;
  return (
    <Link href={`/admin/users/${p.id}`} className="font-medium text-zinc-900 hover:text-indigo-600 hover:underline dark:text-zinc-100 dark:hover:text-indigo-400">
      {p.name}
    </Link>
  );
}

export function EventIcon({ event, size = 'md' }: { event: AuditEvent; size?: 'sm' | 'md' }) {
  const { icon: Icon, tone } = describe(event);
  return (
    <span className={cx('flex flex-none items-center justify-center rounded-lg ring-1 ring-inset', TONE[tone], size === 'sm' ? 'h-7 w-7' : 'h-8 w-8')}>
      <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
    </span>
  );
}

/** "Admin Manager suspended Jane Doe · “spam”" with names linked to their profiles. */
export function EventSentence({ event, showExtra = true }: { event: AuditEvent; showExtra?: boolean }) {
  const { verb, withTarget, suffix, extra } = describe(event);
  return (
    <span className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
      <Person p={event.actor} fallback="Deleted user" /> {verb}{' '}
      {withTarget && <Person p={event.target} fallback={event.targetId ? 'a deleted user' : 'someone'} />}
      {suffix ? <> {suffix}</> : null}
      {showExtra && extra && <span className="text-zinc-400 dark:text-zinc-500"> · {extra}</span>}
    </span>
  );
}

/** Key/value view of the raw JSON details, for expandable audit rows. */
export function EventDetails({ details }: { details: string | null }) {
  const d = parse(details);
  const entries = Object.entries(d);
  if (!entries.length) return <p className="text-xs text-zinc-400">No additional details.</p>;
  return (
    <dl className="grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-[max-content_1fr]">
      {entries.map(([k, v]) => (
        <React.Fragment key={k}>
          <dt className="font-medium text-zinc-500 dark:text-zinc-400">{k}</dt>
          <dd className="break-all font-mono text-zinc-700 dark:text-zinc-300">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</dd>
        </React.Fragment>
      ))}
    </dl>
  );
}

/** Loads actor/target people for a page of audit rows in one extra query. */
export async function withPeople<
  T extends { id: string; action: string; createdAt: Date; details: string | null; targetId: string | null; user: EventPerson | null },
>(rows: T[], loadUsers: (ids: string[]) => Promise<EventPerson[]>): Promise<(AuditEvent & { raw: T })[]> {
  const ids = [...new Set(rows.map((r) => r.targetId).filter((x): x is string => !!x))];
  const people = ids.length ? await loadUsers(ids) : [];
  const byId = new Map(people.map((p) => [p.id, p]));
  return rows.map((r) => ({
    id: r.id,
    action: r.action,
    createdAt: r.createdAt,
    details: r.details,
    actor: r.user,
    targetId: r.targetId,
    target: r.targetId ? byId.get(r.targetId) ?? null : null,
    raw: r,
  }));
}
