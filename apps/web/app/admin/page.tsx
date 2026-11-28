import Link from 'next/link';
import { ArrowDownRight, ArrowRight, ArrowUpRight, ShieldAlert, ShieldCheck, UserPlus, Users, Activity } from 'lucide-react';
import { prisma } from '@platform/db';
import { requireAdminPage } from '@/lib/admin';
import { dailySignIns, dailySignups } from '@/lib/admin-stats';
import { ActivityPanel } from '@/components/admin/activity-panel';
import { SegmentedBar, Sparkline } from '@/components/admin/charts';
import { EventIcon, EventSentence, withPeople } from '@/components/admin/events';
import {
  Card,
  Chip,
  EmptyState,
  PageHeader,
  ROLE_TEXT,
  RoleBadge,
  StatCard,
  TimeAgo,
  UserAvatar,
  btn,
  cardClass,
} from '@/components/admin/ui';
import { cx } from '@/lib/cx';

const DAY = 86_400_000;

// Categorical slots 1-4 of the validated chart palette, fixed order (light / dark steps).
const SLOT = [
  'bg-[#2a78d6] dark:bg-[#3987e5]',
  'bg-[#eb6834] dark:bg-[#d95926]',
  'bg-[#1baf7a] dark:bg-[#199e70]',
  'bg-[#eda100] dark:bg-[#c98500]',
];

function greeting() {
  const h = Number(new Intl.DateTimeFormat('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()));
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default async function AdminOverviewPage() {
  const actor = await requireAdminPage();
  const now = Date.now();

  const [total, newThisWeek, newPrevWeek, active7d, activeToday, suspended, roleGroups, planGroups, signups, signIns, recentUsers, recentLogs] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: new Date(now - 7 * DAY) } } }),
      prisma.user.count({ where: { createdAt: { gte: new Date(now - 14 * DAY), lt: new Date(now - 7 * DAY) } } }),
      prisma.user.count({ where: { lastLoginAt: { gte: new Date(now - 7 * DAY) } } }),
      prisma.user.count({ where: { lastLoginAt: { gte: new Date(now - DAY) } } }),
      prisma.user.count({ where: { suspendedAt: { not: null } } }),
      prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
      prisma.subscription.groupBy({ by: ['tier'], where: { isActive: true }, _count: { _all: true } }),
      dailySignups(180),
      dailySignIns(180),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 7,
        select: { id: true, action: true, createdAt: true, details: true, targetId: true, user: { select: { id: true, name: true, email: true } } },
      }),
    ]);

  const activity = await withPeople(recentLogs, (ids) =>
    prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, email: true } })
  );

  // Sparklines (last 30 days).
  const signups30 = signups.slice(-30).map((d) => d.value);
  const signins30 = signIns.slice(-30).map((d) => d.value);
  const cumulative: number[] = [];
  let running = total - signups30.reduce((s, v) => s + v, 0);
  for (const v of signups30) cumulative.push((running += v));

  const weekDiff = newThisWeek - newPrevWeek;

  const roleSegments = ['USER', 'MODERATOR', 'ADMIN', 'SUPERADMIN'].map((role, i) => ({
    key: role,
    label: ROLE_TEXT[role],
    value: roleGroups.find((g) => g.role === role)?._count._all ?? 0,
    colorClass: SLOT[i]!,
  }));
  const pro = planGroups.find((g) => g.tier === 'PRO')?._count._all ?? 0;
  const enterprise = planGroups.find((g) => g.tier === 'ENTERPRISE')?._count._all ?? 0;
  const planSegments = [
    { key: 'FREE', label: 'Free', value: Math.max(0, total - pro - enterprise), colorClass: SLOT[0]! },
    { key: 'PRO', label: 'Pro', value: pro, colorClass: SLOT[1]! },
    { key: 'ENTERPRISE', label: 'Enterprise', value: enterprise, colorClass: SLOT[2]! },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${actor.name.split(' ')[0]}`}
        actions={
          <>
            <Link href="/admin/audit-logs" className={btn.secondary}>
              <Activity className="h-4 w-4" /> Audit log
            </Link>
            <Link href="/admin/users/new" className={btn.primary}>
              <UserPlus className="h-4 w-4" /> Add user
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          href="/admin/users"
          label="Total users"
          value={total.toLocaleString()}
          chip={
            newThisWeek > 0 ? (
              <Chip tone="up" title="Accounts created in the last 7 days">
                <ArrowUpRight className="h-3 w-3" /> {newThisWeek} this week
              </Chip>
            ) : (
              <Chip>No new this week</Chip>
            )
          }
          visual={<Sparkline values={cumulative} label="Total users over the last 30 days" />}
        />
        <StatCard
          href="/admin/users?sort=newest"
          label="New sign-ups · 7d"
          value={newThisWeek.toLocaleString()}
          chip={
            weekDiff > 0 ? (
              <Chip tone="up" title={`Previous 7 days: ${newPrevWeek}`}>
                <ArrowUpRight className="h-3 w-3" /> {weekDiff} vs last week
              </Chip>
            ) : weekDiff < 0 ? (
              <Chip tone="down" title={`Previous 7 days: ${newPrevWeek}`}>
                <ArrowDownRight className="h-3 w-3" /> {Math.abs(weekDiff)} vs last week
              </Chip>
            ) : (
              <Chip title={`Previous 7 days: ${newPrevWeek}`}>Same as last week</Chip>
            )
          }
          visual={<Sparkline values={signups30} label="Daily sign-ups over the last 30 days" />}
        />
        <StatCard
          href="/admin/users?sort=last-login"
          label="Active users · 7d"
          value={active7d.toLocaleString()}
          chip={<Chip title="Signed in during the last 24 hours">{activeToday.toLocaleString()} today</Chip>}
          visual={
            <Sparkline
              values={signins30}
              strokeClass="stroke-teal-600"
              fillClass="fill-teal-600/10"
              dotClass="bg-teal-600"
              label="Daily sign-ins over the last 30 days"
            />
          }
        />
        <StatCard
          href="/admin/users?status=suspended"
          label="Suspended"
          value={suspended.toLocaleString()}
          chip={suspended > 0 ? <Chip tone="warn">Needs review</Chip> : <Chip tone="good">All clear</Chip>}
          visual={
            <span
              className={cx(
                'ml-auto flex h-10 w-10 items-center justify-center rounded-xl',
                suspended > 0 ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
              )}
            >
              {suspended > 0 ? <ShieldAlert className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
            </span>
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className={cx(cardClass, 'lg:col-span-2')}>
          <ActivityPanel signups={signups} signIns={signIns} />
        </section>
        <div className="grid gap-4">
          <Card title="Users by role">
            <SegmentedBar segments={roleSegments} />
          </Card>
          <Card title="Plans">
            <SegmentedBar segments={planSegments} />
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title="Recent sign-ups"
          flush
          actions={
            <Link href="/admin/users" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {recentUsers.length === 0 ? (
            <EmptyState icon={<Users className="h-5 w-5" />} title="No users yet" />
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {recentUsers.map((u) => (
                <li key={u.id}>
                  <Link href={`/admin/users/${u.id}`} className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-zinc-50/80 dark:hover:bg-white/[0.02]">
                    <UserAvatar name={u.name} seed={u.id} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">{u.name}</p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{u.email}</p>
                    </div>
                    <RoleBadge role={u.role} />
                    <span className="hidden w-20 text-right text-xs text-zinc-500 dark:text-zinc-400 sm:block">
                      <TimeAgo date={u.createdAt} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Recent activity"
          flush
          actions={
            <Link href="/admin/audit-logs" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {activity.length === 0 ? (
            <EmptyState icon={<Activity className="h-5 w-5" />} title="No activity yet" />
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {activity.map((e) => (
                <li key={e.id} className="flex items-center gap-3 px-5 py-3">
                  <EventIcon event={e} />
                  <div className="min-w-0 flex-1 truncate">
                    <EventSentence event={e} showExtra={false} />
                  </div>
                  <span className="flex-none text-xs text-zinc-500 dark:text-zinc-400">
                    <TimeAgo date={e.createdAt} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
