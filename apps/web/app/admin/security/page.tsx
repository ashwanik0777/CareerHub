import Link from 'next/link';
import { AppWindow, KeyRound, MonitorSmartphone } from 'lucide-react';
import { prisma } from '@platform/db';
import { canManage, requireAdminPage } from '@/lib/admin';
import { RevokeButton } from '@/components/admin/toaster';
import {
  EmptyRow,
  LinkTabs,
  PageHeader,
  TableHead,
  TableShell,
  TimeAgo,
  UserAvatar,
  cardClass,
  describeUserAgent,
  formatDay,
  td,
  th,
  tr,
} from '@/components/admin/ui';

const LIST_LIMIT = 100;
type Tab = 'sessions' | 'keys' | 'apps';

function Owner({ user }: { user: { id: string; name: string; email: string } }) {
  return (
    <Link href={`/admin/users/${user.id}`} className="group flex min-w-0 items-center gap-2.5">
      <UserAvatar name={user.name} seed={user.id} size="sm" />
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">{user.name}</span>
        <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{user.email}</span>
      </span>
    </Link>
  );
}

export default async function SecurityPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const actor = await requireAdminPage();
  const raw = (await searchParams).tab;
  const tab: Tab = raw === 'keys' || raw === 'apps' ? raw : 'sessions';
  const now = new Date();
  const owner = { select: { id: true, name: true, email: true, role: true } } as const;

  const [sessionCount, keyCount, appCount, sessions, keys, apps] = await Promise.all([
    prisma.session.count({ where: { expiresAt: { gt: now } } }),
    prisma.apiKey.count(),
    prisma.oauthClient.count(),
    tab === 'sessions'
      ? prisma.session.findMany({
          where: { expiresAt: { gt: now } },
          orderBy: { createdAt: 'desc' },
          take: LIST_LIMIT,
          select: { id: true, ipAddress: true, userAgent: true, createdAt: true, expiresAt: true, user: owner },
        })
      : Promise.resolve([]),
    tab === 'keys'
      ? prisma.apiKey.findMany({
          orderBy: { createdAt: 'desc' },
          take: LIST_LIMIT,
          select: { id: true, name: true, keyPrefix: true, scopes: true, lastUsedAt: true, expiresAt: true, oauthClientId: true, user: owner },
        })
      : Promise.resolve([]),
    tab === 'apps'
      ? prisma.oauthClient.findMany({
          orderBy: { createdAt: 'desc' },
          take: LIST_LIMIT,
          select: { id: true, name: true, clientId: true, redirectUris: true, createdAt: true, user: owner, _count: { select: { consents: true } } },
        })
      : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Sessions & keys" />

      <section className={cardClass}>
        <div className="border-b border-zinc-100 p-3 dark:border-zinc-800">
          <LinkTabs
            tabs={[
              { label: 'Active sessions', href: '/admin/security', active: tab === 'sessions', count: sessionCount },
              { label: 'API keys', href: '/admin/security?tab=keys', active: tab === 'keys', count: keyCount },
              { label: 'OAuth apps', href: '/admin/security?tab=apps', active: tab === 'apps', count: appCount },
            ]}
          />
        </div>

        {tab === 'sessions' && (
          <TableShell minWidth={760}>
            <TableHead>
              <th className={th}>User</th>
              <th className={th}>Device</th>
              <th className={th}>IP address</th>
              <th className={th}>Signed in</th>
              <th className={th}>Expires</th>
              <th className={`${th} w-24`}>
                <span className="sr-only">Actions</span>
              </th>
            </TableHead>
            <tbody>
              {sessions.length === 0 && <EmptyRow colSpan={6} icon={<MonitorSmartphone className="h-5 w-5" />} title="No active sessions" />}
              {sessions.map((s) => (
                <tr key={s.id} className={tr}>
                  <td className={`${td} max-w-[260px]`}>
                    <Owner user={s.user} />
                  </td>
                  <td className={td}>
                    {describeUserAgent(s.userAgent)}
                    {s.user.id === actor.id && (
                      <span className="ml-2 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">You</span>
                    )}
                  </td>
                  <td className={`${td} font-mono text-xs`}>{s.ipAddress ?? '—'}</td>
                  <td className={td}>
                    <TimeAgo date={s.createdAt} />
                  </td>
                  <td className={`${td} whitespace-nowrap text-zinc-500 dark:text-zinc-400`}>{formatDay(s.expiresAt)}</td>
                  <td className={`${td} text-right`}>
                    {canManage(actor, s.user) && (
                      <RevokeButton
                        url={`/api/admin/sessions/${s.id}`}
                        label="Sign out"
                        title="Sign out this session?"
                        description={`${s.user.email} on ${describeUserAgent(s.userAgent)} will be signed out.`}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}

        {tab === 'keys' && (
          <TableShell minWidth={860}>
            <TableHead>
              <th className={th}>Owner</th>
              <th className={th}>Name</th>
              <th className={th}>Key</th>
              <th className={th}>Scopes</th>
              <th className={th}>Last used</th>
              <th className={th}>Expires</th>
              <th className={`${th} w-24`}>
                <span className="sr-only">Actions</span>
              </th>
            </TableHead>
            <tbody>
              {keys.length === 0 && <EmptyRow colSpan={7} icon={<KeyRound className="h-5 w-5" />} title="No API keys have been created" />}
              {keys.map((k) => {
                const expired = !!k.expiresAt && k.expiresAt < now;
                return (
                  <tr key={k.id} className={tr}>
                    <td className={`${td} max-w-[240px]`}>
                      <Owner user={k.user} />
                    </td>
                    <td className={`${td} font-medium text-zinc-900 dark:text-zinc-100`}>
                      {k.name}
                      {k.oauthClientId && <span className="ml-2 text-xs font-normal text-zinc-400">OAuth</span>}
                    </td>
                    <td className={`${td} font-mono text-xs`}>{k.keyPrefix}…</td>
                    <td className={`${td} text-xs`}>{k.scopes.join(', ')}</td>
                    <td className={td}>
                      <TimeAgo date={k.lastUsedAt} />
                    </td>
                    <td className={`${td} whitespace-nowrap ${expired ? 'font-medium text-red-600 dark:text-red-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
                      {k.expiresAt ? (expired ? 'Expired' : formatDay(k.expiresAt)) : 'Never'}
                    </td>
                    <td className={`${td} text-right`}>
                      {canManage(actor, k.user) && (
                        <RevokeButton
                          url={`/api/admin/api-keys/${k.id}`}
                          title="Revoke this API key?"
                          description={`Requests using ${k.keyPrefix}… (owned by ${k.user.email}) are rejected immediately.`}
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableShell>
        )}

        {tab === 'apps' && (
          <TableShell minWidth={860}>
            <TableHead>
              <th className={th}>App</th>
              <th className={th}>Client ID</th>
              <th className={th}>Owner</th>
              <th className={th}>Redirect URIs</th>
              <th className={th}>Authorised users</th>
              <th className={th}>Registered</th>
            </TableHead>
            <tbody>
              {apps.length === 0 && <EmptyRow colSpan={6} icon={<AppWindow className="h-5 w-5" />} title="No OAuth applications registered" />}
              {apps.map((c) => (
                <tr key={c.id} className={tr}>
                  <td className={`${td} font-medium text-zinc-900 dark:text-zinc-100`}>{c.name}</td>
                  <td className={`${td} font-mono text-xs`}>{c.clientId}</td>
                  <td className={`${td} max-w-[220px]`}>
                    <Owner user={c.user} />
                  </td>
                  <td className={`${td} max-w-[260px] text-xs`}>
                    <span className="line-clamp-2 break-all">{c.redirectUris.join(', ')}</span>
                  </td>
                  <td className={`${td} tabular-nums`}>{c._count.consents}</td>
                  <td className={`${td} whitespace-nowrap text-zinc-500 dark:text-zinc-400`}>{formatDay(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}
      </section>
    </div>
  );
}
