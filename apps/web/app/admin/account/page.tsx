import { cookies } from 'next/headers';
import { KeyRound, MonitorSmartphone } from 'lucide-react';
import { prisma } from '@platform/db';
import { requireAdminPage } from '@/lib/admin';
import { ChangePasswordForm } from '@/components/admin/change-password-form';
import { Card, DetailList, EmptyState, PageHeader, RoleBadge, TimeAgo, UserAvatar, describeUserAgent, formatDay } from '@/components/admin/ui';

export default async function AdminAccountPage() {
  const actor = await requireAdminPage();
  const currentToken = (await cookies()).get('session_token')?.value;
  const [me, sessions] = await Promise.all([
    prisma.user.findUnique({ where: { id: actor.id }, select: { createdAt: true, lastLoginAt: true, isEmailVerified: true } }),
    prisma.session.findMany({
      where: { userId: actor.id, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, token: true, userAgent: true, ipAddress: true, createdAt: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="My account" />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-4">
              <UserAvatar name={actor.name} seed={actor.id} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-zinc-900 dark:text-white">{actor.name}</p>
                <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">{actor.email}</p>
              </div>
            </div>
            <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <DetailList
                items={[
                  { label: 'Role', value: <RoleBadge role={actor.role} /> },
                  { label: 'Email', value: me?.isEmailVerified ? 'Verified' : 'Not verified' },
                  { label: 'Member since', value: formatDay(me?.createdAt) },
                  { label: 'Last sign-in', value: <TimeAgo date={me?.lastLoginAt} /> },
                ]}
              />
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card title="Password" icon={<KeyRound className="h-4 w-4" />}>
            <ChangePasswordForm />
          </Card>

          <Card title="Signed-in devices" icon={<MonitorSmartphone className="h-4 w-4" />} flush>
            {sessions.length === 0 ? (
              <EmptyState icon={<MonitorSmartphone className="h-5 w-5" />} title="No active sessions" />
            ) : (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {sessions.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                    <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      <MonitorSmartphone className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
                        {describeUserAgent(s.userAgent)}
                        {s.token === currentToken && (
                          <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                            This device
                          </span>
                        )}
                      </span>
                      <span className="block font-mono text-xs text-zinc-500 dark:text-zinc-400">{s.ipAddress ?? '—'}</span>
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      <TimeAgo date={s.createdAt} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
