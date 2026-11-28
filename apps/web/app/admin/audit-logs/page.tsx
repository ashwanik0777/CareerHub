import { ChevronRight, Download, SearchX } from 'lucide-react';
import { prisma } from '@platform/db';
import { adminAuditQuerySchema } from '@platform/validation';
import { requireAdminPage } from '@/lib/admin';
import { AUDIT_PAGE_SIZE, auditWhere, toParams } from '@/lib/admin-queries';
import { ClearFilters, DateRangeFilter, SearchFilter, SelectFilter } from '@/components/admin/filters';
import { EventDetails, EventIcon, EventSentence, withPeople } from '@/components/admin/events';
import {
  EmptyState,
  PageHeader,
  Pagination,
  TimeAgo,
  actionLabel,
  btn,
  cardClass,
  describeUserAgent,
  formatDateTime,
} from '@/components/admin/ui';

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const query = adminAuditQuerySchema.parse(await searchParams);
  const where = auditWhere(query);

  const [total, rows, actions] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * AUDIT_PAGE_SIZE,
      take: AUDIT_PAGE_SIZE,
      select: {
        id: true,
        action: true,
        createdAt: true,
        ipAddress: true,
        userAgent: true,
        details: true,
        targetId: true,
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.auditLog.groupBy({ by: ['action'], _count: { _all: true }, orderBy: { action: 'asc' } }),
  ]);

  const events = await withPeople(rows, (ids) =>
    prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, email: true } })
  );

  const params = toParams(query);
  const exportQs = new URLSearchParams(params as Record<string, string>).toString();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit logs"
        actions={
          <a href={`/api/admin/audit-logs/export${exportQs ? `?${exportQs}` : ''}`} className={btn.secondary}>
            <Download className="h-4 w-4" /> Export
          </a>
        }
      />

      <section className={cardClass}>
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 p-3 dark:border-zinc-800">
          <SearchFilter placeholder="Search user, email or IP" className="w-full sm:w-72" />
          <SelectFilter
            name="action"
            label="Event"
            defaultLabel="All events"
            menuClassName="max-h-80 overflow-y-auto"
            options={actions.map((a) => ({ value: a.action, label: `${actionLabel(a.action)} (${a._count._all})` }))}
          />
          <DateRangeFilter />
          <ClearFilters names={['q', 'action', 'from', 'to']} />
        </div>

        {events.length === 0 ? (
          <EmptyState icon={<SearchX className="h-5 w-5" />} title="No events match these filters" />
        ) : (
          <ul>
            {events.map((e) => (
              <li key={e.id} className="border-t border-zinc-100 first:border-t-0 dark:border-zinc-800/70">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 transition-colors hover:bg-zinc-50/70 dark:hover:bg-white/[0.02] [&::-webkit-details-marker]:hidden">
                    <EventIcon event={e} />
                    <div className="min-w-0 flex-1">
                      <EventSentence event={e} />
                    </div>
                    <div className="hidden w-40 flex-none text-right text-xs text-zinc-500 dark:text-zinc-400 md:block">
                      <span className="block font-mono">{e.raw.ipAddress ?? '—'}</span>
                      <span className="block truncate">{describeUserAgent(e.raw.userAgent)}</span>
                    </div>
                    <span className="w-20 flex-none text-right text-xs text-zinc-500 dark:text-zinc-400">
                      <TimeAgo date={e.createdAt} />
                    </span>
                    <ChevronRight className="h-4 w-4 flex-none text-zinc-300 transition-transform group-open:rotate-90 dark:text-zinc-600" />
                  </summary>
                  <div className="space-y-3 bg-zinc-50/60 px-5 py-4 pl-16 dark:bg-white/[0.015]">
                    <div className="grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-[max-content_1fr]">
                      <span className="font-medium text-zinc-500 dark:text-zinc-400">event</span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-300">{e.action}</span>
                      <span className="font-medium text-zinc-500 dark:text-zinc-400">time</span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-300">{formatDateTime(e.createdAt)}</span>
                      <span className="font-medium text-zinc-500 dark:text-zinc-400">ip</span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-300">{e.raw.ipAddress ?? '—'}</span>
                      <span className="font-medium text-zinc-500 dark:text-zinc-400">user agent</span>
                      <span className="break-all font-mono text-zinc-700 dark:text-zinc-300">{e.raw.userAgent ?? '—'}</span>
                    </div>
                    {e.details && (
                      <div className="border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
                        <EventDetails details={e.details} />
                      </div>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={query.page} pageSize={AUDIT_PAGE_SIZE} total={total} basePath="/admin/audit-logs" params={params} />
      </section>
    </div>
  );
}
