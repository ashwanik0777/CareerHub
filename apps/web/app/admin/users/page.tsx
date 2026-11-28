import Link from 'next/link';
import { BadgeCheck, Download, SearchX, UserPlus } from 'lucide-react';
import { prisma } from '@platform/db';
import { adminUserListQuerySchema } from '@platform/validation';
import { canManage, requireAdminPage } from '@/lib/admin';
import { USERS_PAGE_SIZE, toParams, userOrderBy, userWhere } from '@/lib/admin-queries';
import { ClearFilters, SearchFilter, SelectFilter } from '@/components/admin/filters';
import { UserRowActions } from '@/components/admin/user-row-actions';
import {
  EmptyRow,
  LinkTabs,
  PageHeader,
  Pagination,
  PlanBadge,
  RoleBadge,
  StatusBadge,
  TableHead,
  TableShell,
  TimeAgo,
  UserAvatar,
  btn,
  cardClass,
  formatDay,
  td,
  th,
  tr,
} from '@/components/admin/ui';

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireAdminPage();
  const query = adminUserListQuerySchema.parse(await searchParams);
  const where = userWhere(query);
  // Tab counts respect the search and role filter, but not the status itself.
  const base = userWhere({ ...query, status: undefined, verified: undefined });

  const [total, users, allCount, activeCount, suspendedCount, unverifiedCount] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: userOrderBy(query.sort),
      skip: (query.page - 1) * USERS_PAGE_SIZE,
      take: USERS_PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isEmailVerified: true,
        suspendedAt: true,
        lastLoginAt: true,
        createdAt: true,
        subscription: { select: { tier: true, isActive: true } },
      },
    }),
    prisma.user.count({ where: base }),
    prisma.user.count({ where: { ...base, suspendedAt: null } }),
    prisma.user.count({ where: { ...base, suspendedAt: { not: null } } }),
    prisma.user.count({ where: { ...base, isEmailVerified: false } }),
  ]);

  const params = toParams(query);
  const exportQs = new URLSearchParams(params as Record<string, string>).toString();

  const tabHref = (extra: Record<string, string>) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== 'status' && k !== 'verified') qs.set(k, v);
    for (const [k, v] of Object.entries(extra)) qs.set(k, v);
    const s = qs.toString();
    return s ? `/admin/users?${s}` : '/admin/users';
  };
  const tabs = [
    { label: 'All', href: tabHref({}), active: !query.status && !query.verified, count: allCount },
    { label: 'Active', href: tabHref({ status: 'active' }), active: query.status === 'active' && !query.verified, count: activeCount },
    { label: 'Suspended', href: tabHref({ status: 'suspended' }), active: query.status === 'suspended' && !query.verified, count: suspendedCount },
    { label: 'Unverified', href: tabHref({ verified: 'no' }), active: query.verified === 'no' && !query.status, count: unverifiedCount },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        actions={
          <>
            <a href={`/api/admin/users/export${exportQs ? `?${exportQs}` : ''}`} className={btn.secondary}>
              <Download className="h-4 w-4" /> Export
            </a>
            <Link href="/admin/users/new" className={btn.primary}>
              <UserPlus className="h-4 w-4" /> Add user
            </Link>
          </>
        }
      />

      <section className={cardClass}>
        <div className="flex flex-col gap-3 border-b border-zinc-100 p-3 dark:border-zinc-800 xl:flex-row xl:items-center xl:justify-between">
          <LinkTabs tabs={tabs} />
          <div className="flex flex-wrap items-center gap-2">
            <SearchFilter placeholder="Search name or email" className="w-full sm:w-64" />
            <SelectFilter
              name="role"
              label="Role"
              defaultLabel="All roles"
              options={[
                { value: 'USER', label: 'User' },
                { value: 'MODERATOR', label: 'Moderator' },
                { value: 'ADMIN', label: 'Admin' },
                { value: 'SUPERADMIN', label: 'Super admin' },
              ]}
            />
            <SelectFilter
              name="sort"
              label="Sort"
              defaultLabel="Newest first"
              options={[
                { value: 'oldest', label: 'Oldest first' },
                { value: 'name', label: 'Name A–Z' },
                { value: 'last-login', label: 'Recently active' },
              ]}
            />
            <ClearFilters names={['q', 'role', 'sort']} />
          </div>
        </div>

        <TableShell minWidth={860}>
          <TableHead>
            <th className={th}>User</th>
            <th className={th}>Role</th>
            <th className={th}>Plan</th>
            <th className={th}>Status</th>
            <th className={th}>Last active</th>
            <th className={th}>Joined</th>
            <th className={`${th} w-12`}>
              <span className="sr-only">Actions</span>
            </th>
          </TableHead>
          <tbody>
            {users.length === 0 && <EmptyRow colSpan={7} icon={<SearchX className="h-5 w-5" />} title="No users match these filters" />}
            {users.map((u) => (
              <tr key={u.id} className={tr}>
                <td className={td}>
                  <Link href={`/admin/users/${u.id}`} className="group flex min-w-0 items-center gap-3">
                    <UserAvatar name={u.name} seed={u.id} />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1 font-medium text-zinc-900 transition-colors group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
                        <span className="truncate">{u.name}</span>
                        {u.isEmailVerified && <BadgeCheck className="h-3.5 w-3.5 flex-none text-indigo-500" aria-label="Verified email" />}
                      </span>
                      <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{u.email}</span>
                    </span>
                  </Link>
                </td>
                <td className={td}>
                  <RoleBadge role={u.role} />
                </td>
                <td className={td}>
                  <PlanBadge tier={u.subscription?.isActive ? u.subscription.tier : 'FREE'} />
                </td>
                <td className={td}>
                  <StatusBadge suspended={!!u.suspendedAt} />
                </td>
                <td className={`${td} text-zinc-500 dark:text-zinc-400`}>
                  <TimeAgo date={u.lastLoginAt} />
                </td>
                <td className={`${td} whitespace-nowrap text-zinc-500 dark:text-zinc-400`}>{formatDay(u.createdAt)}</td>
                <td className={`${td} text-right`}>
                  <UserRowActions
                    user={{ id: u.id, name: u.name, email: u.email, suspended: !!u.suspendedAt }}
                    manageable={canManage(actor, u)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </TableShell>
        <Pagination page={query.page} pageSize={USERS_PAGE_SIZE} total={total} basePath="/admin/users" params={params} />
      </section>
    </div>
  );
}
