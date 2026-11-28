import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Ban, BadgeCheck, Briefcase, FileText, FolderGit2, Github, Globe, GraduationCap, KeyRound, Layers, Linkedin, Lock, MapPin, MonitorSmartphone, Phone, Sparkles, UserRound, History } from 'lucide-react';
import { prisma } from '@platform/db';
import { assignableRoles, canManage, requireAdminPage } from '@/lib/admin';
import { CopyButton, UserHeaderActions, UserManageCard } from '@/components/admin/user-detail-actions';
import { RevokeButton } from '@/components/admin/toaster';
import { EventIcon, EventSentence, withPeople } from '@/components/admin/events';
import {
  Card,
  DetailList,
  EmptyRow,
  EmptyState,
  LinkTabs,
  PlanBadge,
  RoleBadge,
  StatusBadge,
  TableHead,
  TableShell,
  TimeAgo,
  UserAvatar,
  describeUserAgent,
  formatDateTime,
  formatDay,
  td,
  th,
  tr,
} from '@/components/admin/ui';

type Tab = 'overview' | 'sessions' | 'keys' | 'activity';

function InfoRow({ icon: Icon, children }: { icon: typeof MapPin; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 truncate">{children}</span>
    </li>
  );
}

export default async function AdminUserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const actor = await requireAdminPage();
  const { id } = await params;
  const rawTab = (await searchParams).tab;
  const tab: Tab = rawTab === 'sessions' || rawTab === 'keys' || rawTab === 'activity' ? rawTab : 'overview';
  const now = new Date();

  const [user, activeSessions] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isEmailVerified: true,
        suspendedAt: true,
        suspendedReason: true,
        lastLoginAt: true,
        createdAt: true,
        subscription: { select: { tier: true, isActive: true } },
        profile: {
          select: {
            headline: true,
            location: true,
            phone: true,
            websiteUrl: true,
            githubUrl: true,
            linkedinUrl: true,
            _count: { select: { experiences: true, educations: true, projects: true, skills: true } },
          },
        },
        _count: { select: { resumes: true, profileVariants: true, apiKeys: true } },
      },
    }),
    prisma.session.count({ where: { userId: id, expiresAt: { gt: now } } }),
  ]);
  if (!user) notFound();

  // Only the active tab's data is loaded.
  const [sessions, apiKeys, events, suspendLog] = await Promise.all([
    tab === 'sessions'
      ? prisma.session.findMany({
          where: { userId: id, expiresAt: { gt: now } },
          orderBy: { createdAt: 'desc' },
          take: 50,
          select: { id: true, ipAddress: true, userAgent: true, createdAt: true, expiresAt: true },
        })
      : Promise.resolve([]),
    tab === 'keys'
      ? prisma.apiKey.findMany({
          where: { userId: id },
          orderBy: { createdAt: 'desc' },
          take: 50,
          select: { id: true, name: true, keyPrefix: true, scopes: true, lastUsedAt: true, expiresAt: true, oauthClientId: true },
        })
      : Promise.resolve([]),
    tab === 'activity'
      ? prisma.auditLog.findMany({
          where: { OR: [{ userId: id }, { targetId: id }] },
          orderBy: { createdAt: 'desc' },
          take: 40,
          select: { id: true, action: true, createdAt: true, details: true, targetId: true, user: { select: { id: true, name: true, email: true } } },
        })
      : Promise.resolve([]),
    user.suspendedAt
      ? prisma.auditLog.findFirst({
          where: { targetId: id, action: 'ADMIN_USER_SUSPENDED' },
          orderBy: { createdAt: 'desc' },
          select: { user: { select: { name: true } } },
        })
      : Promise.resolve(null),
  ]);
  const timeline = await withPeople(events, (ids) =>
    prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, email: true } })
  );

  const manageable = canManage(actor, user);
  const tier = user.subscription?.isActive ? user.subscription.tier : 'FREE';
  const managed = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    tier,
    isEmailVerified: user.isEmailVerified,
    suspended: !!user.suspendedAt,
  };
  const p = user.profile;
  const base = `/admin/users/${user.id}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <UserAvatar name={user.name} seed={user.id} size="xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">{user.name}</h1>
            {user.isEmailVerified && <BadgeCheck className="h-5 w-5 flex-none text-indigo-500" aria-label="Verified email" />}
          </div>
          <div className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="truncate">{user.email}</span>
            <CopyButton value={user.email} label="Copy email" />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <RoleBadge role={user.role} />
            <StatusBadge suspended={!!user.suspendedAt} />
            <PlanBadge tier={tier} />
          </div>
        </div>
        {manageable && <UserHeaderActions user={managed} />}
      </div>

      {user.suspendedAt && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
          <Ban className="mt-0.5 h-4 w-4 flex-none" />
          <p>
            <span className="font-semibold">Suspended {formatDateTime(user.suspendedAt)}</span>
            {suspendLog?.user?.name ? ` by ${suspendLog.user.name}` : ''}
            {user.suspendedReason ? <span className="text-red-700/80 dark:text-red-300/80"> · {user.suspendedReason}</span> : null}
          </p>
        </div>
      )}

      <div className="border-b border-zinc-200/80 pb-3 dark:border-zinc-800">
        <LinkTabs
          tabs={[
            { label: 'Overview', href: base, active: tab === 'overview' },
            { label: 'Sessions', href: `${base}?tab=sessions`, active: tab === 'sessions', count: activeSessions },
            { label: 'API keys', href: `${base}?tab=keys`, active: tab === 'keys', count: user._count.apiKeys },
            { label: 'Activity', href: `${base}?tab=activity`, active: tab === 'activity' },
          ]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { icon: FileText, label: 'Resumes', value: user._count.resumes },
                  { icon: Layers, label: 'Profile variants', value: user._count.profileVariants },
                  { icon: Briefcase, label: 'Experience', value: p?._count.experiences ?? 0 },
                  { icon: GraduationCap, label: 'Education', value: p?._count.educations ?? 0 },
                  { icon: FolderGit2, label: 'Projects', value: p?._count.projects ?? 0 },
                  { icon: Sparkles, label: 'Skills', value: p?._count.skills ?? 0 },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                    <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
                      <p className="text-lg font-semibold tabular-nums text-zinc-900 dark:text-white">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Card title="Profile">
                {p && (p.headline || p.location || p.phone || p.websiteUrl || p.githubUrl || p.linkedinUrl) ? (
                  <div className="space-y-4">
                    {p.headline && <p className="text-[15px] font-medium text-zinc-900 dark:text-white">{p.headline}</p>}
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {p.location && <InfoRow icon={MapPin}>{p.location}</InfoRow>}
                      {p.phone && <InfoRow icon={Phone}>{p.phone}</InfoRow>}
                      {p.websiteUrl && <InfoRow icon={Globe}>{p.websiteUrl}</InfoRow>}
                      {p.githubUrl && <InfoRow icon={Github}>{p.githubUrl}</InfoRow>}
                      {p.linkedinUrl && <InfoRow icon={Linkedin}>{p.linkedinUrl}</InfoRow>}
                    </ul>
                  </div>
                ) : (
                  <EmptyState icon={<UserRound className="h-5 w-5" />} title="Profile not filled in yet" />
                )}
              </Card>
            </>
          )}

          {tab === 'sessions' && (
            <Card title="Active sessions" flush>
              <TableShell minWidth={600}>
                <TableHead>
                  <th className={th}>Device</th>
                  <th className={th}>IP address</th>
                  <th className={th}>Signed in</th>
                  <th className={th}>Expires</th>
                  <th className={`${th} w-24`}>
                    <span className="sr-only">Actions</span>
                  </th>
                </TableHead>
                <tbody>
                  {sessions.length === 0 && <EmptyRow colSpan={5} icon={<MonitorSmartphone className="h-5 w-5" />} title="No active sessions" />}
                  {sessions.map((s) => (
                    <tr key={s.id} className={tr}>
                      <td className={`${td} font-medium text-zinc-900 dark:text-zinc-100`}>{describeUserAgent(s.userAgent)}</td>
                      <td className={`${td} font-mono text-xs`}>{s.ipAddress ?? '—'}</td>
                      <td className={td}>
                        <TimeAgo date={s.createdAt} />
                      </td>
                      <td className={`${td} whitespace-nowrap text-zinc-500`}>{formatDay(s.expiresAt)}</td>
                      <td className={`${td} text-right`}>
                        {manageable && (
                          <RevokeButton
                            url={`/api/admin/sessions/${s.id}`}
                            label="Sign out"
                            title="Sign out this session?"
                            description={`${describeUserAgent(s.userAgent)} (${s.ipAddress ?? 'unknown IP'}) will be signed out.`}
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </TableShell>
            </Card>
          )}

          {tab === 'keys' && (
            <Card title="API keys" flush>
              <TableShell minWidth={640}>
                <TableHead>
                  <th className={th}>Name</th>
                  <th className={th}>Key</th>
                  <th className={th}>Scopes</th>
                  <th className={th}>Last used</th>
                  <th className={`${th} w-24`}>
                    <span className="sr-only">Actions</span>
                  </th>
                </TableHead>
                <tbody>
                  {apiKeys.length === 0 && <EmptyRow colSpan={5} icon={<KeyRound className="h-5 w-5" />} title="No API keys" />}
                  {apiKeys.map((k) => (
                    <tr key={k.id} className={tr}>
                      <td className={`${td} font-medium text-zinc-900 dark:text-zinc-100`}>
                        {k.name}
                        {k.oauthClientId && <span className="ml-2 text-xs font-normal text-zinc-400">OAuth</span>}
                      </td>
                      <td className={`${td} font-mono text-xs`}>{k.keyPrefix}…</td>
                      <td className={`${td} text-xs`}>{k.scopes.join(', ')}</td>
                      <td className={td}>
                        <TimeAgo date={k.lastUsedAt} />
                      </td>
                      <td className={`${td} text-right`}>
                        {manageable && (
                          <RevokeButton
                            url={`/api/admin/api-keys/${k.id}`}
                            title="Revoke this API key?"
                            description={`Requests using ${k.keyPrefix}… are rejected immediately.`}
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </TableShell>
            </Card>
          )}

          {tab === 'activity' && (
            <Card title="Activity" flush>
              {timeline.length === 0 ? (
                <EmptyState icon={<History className="h-5 w-5" />} title="No activity yet" />
              ) : (
                <ol className="relative px-5 py-4">
                  {timeline.map((e, i) => (
                    <li key={e.id} className="relative flex gap-3 pb-5 last:pb-0">
                      {i < timeline.length - 1 && <span aria-hidden className="absolute left-4 top-9 -bottom-0 w-px bg-zinc-200 dark:bg-zinc-800" />}
                      <EventIcon event={e} />
                      <div className="min-w-0 flex-1 pt-1">
                        <EventSentence event={e} />
                        <p className="text-xs text-zinc-400 dark:text-zinc-500">{formatDateTime(e.createdAt)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}
        </div>

        <aside className="min-w-0 space-y-6">
          <Card title="Details">
            <DetailList
              items={[
                { label: 'Joined', value: formatDay(user.createdAt) },
                { label: 'Last active', value: <TimeAgo date={user.lastLoginAt} /> },
                { label: 'Email', value: user.isEmailVerified ? 'Verified' : 'Not verified' },
                { label: 'Active sessions', value: activeSessions },
                {
                  label: 'User ID',
                  value: (
                    <span className="inline-flex items-center gap-1">
                      <span className="font-mono text-xs text-zinc-500">{user.id.slice(0, 8)}…</span>
                      <CopyButton value={user.id} label="Copy user ID" />
                    </span>
                  ),
                },
              ]}
            />
          </Card>

          {manageable ? (
            <Card title="Manage access">
              <UserManageCard user={managed} roles={assignableRoles(actor)} />
            </Card>
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              <Lock className="mt-0.5 h-4 w-4 flex-none text-zinc-400" />
              <p>
                {actor.id === user.id
                  ? 'This is your account. Change your password from My account; role and status can only be changed by another super admin.'
                  : 'Only a super admin can manage admin accounts.'}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
