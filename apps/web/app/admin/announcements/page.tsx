import { Megaphone, Users } from 'lucide-react';
import { prisma } from '@platform/db';
import { requireAdminPage } from '@/lib/admin';
import { AnnouncementForm } from '@/components/admin/announcement-form';
import { Card, EmptyState, PageHeader, TimeAgo, UserAvatar, formatDateTime } from '@/components/admin/ui';

const AUDIENCE_LABEL: Record<string, string> = {
  ALL: 'Everyone',
  USER: 'Users',
  MODERATOR: 'Moderators',
  ADMIN: 'Admins',
  SUPERADMIN: 'Super admins',
};

export default async function AnnouncementsPage() {
  await requireAdminPage();

  const [byRole, history] = await Promise.all([
    prisma.user.groupBy({ by: ['role'], where: { suspendedAt: null }, _count: { _all: true } }),
    prisma.auditLog.findMany({
      where: { action: 'ADMIN_ANNOUNCEMENT_SENT' },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: { id: true, createdAt: true, details: true, user: { select: { id: true, name: true } } },
    }),
  ]);

  const counts: Record<string, number> = { ALL: 0 };
  for (const g of byRole) {
    counts[g.role] = g._count._all;
    counts.ALL! += g._count._all;
  }

  const sent = history.map((h) => {
    let d: { title?: string; message?: string; audience?: string; recipients?: number } = {};
    try {
      d = JSON.parse(h.details ?? '{}');
    } catch {
      // Malformed entries just show the timestamp.
    }
    return { ...h, d };
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Announcements" />

      <Card title="New announcement" icon={<Megaphone className="h-4 w-4" />}>
        <AnnouncementForm audienceCounts={counts} />
      </Card>

      <Card title="Sent" flush>
        {sent.length === 0 ? (
          <EmptyState icon={<Megaphone className="h-5 w-5" />} title="Nothing sent yet" />
        ) : (
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {sent.map((s) => (
              <li key={s.id} className="flex gap-4 px-5 py-4">
                {s.user ? (
                  <UserAvatar name={s.user.name} seed={s.user.id} size="sm" />
                ) : (
                  <span className="h-7 w-7 flex-none rounded-full bg-zinc-100 dark:bg-zinc-800" />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="font-medium text-zinc-900 dark:text-white">{s.d.title ?? 'Announcement'}</p>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400" title={formatDateTime(s.createdAt)}>
                      <TimeAgo date={s.createdAt} />
                    </span>
                  </div>
                  {s.d.message && <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-300">{s.d.message}</p>}
                  <p className="flex items-center gap-3 pt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {AUDIENCE_LABEL[s.d.audience ?? 'ALL'] ?? s.d.audience} · {(s.d.recipients ?? 0).toLocaleString()}
                    </span>
                    <span>{s.user?.name ?? 'Deleted admin'}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
