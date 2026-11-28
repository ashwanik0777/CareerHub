import type { Prisma } from '@platform/db';
import type { AdminAuditQuery, AdminUserListQuery } from '@platform/validation';
import { ADMIN_TIME_ZONE } from '@/lib/admin-stats';

export const USERS_PAGE_SIZE = 20;
export const AUDIT_PAGE_SIZE = 30;
/** Hard cap on CSV exports so one click cannot stream the whole table into memory. */
export const EXPORT_LIMIT = 10_000;

export function userWhere(q: AdminUserListQuery): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = {};
  if (q.q) {
    where.OR = [
      { email: { contains: q.q, mode: 'insensitive' } },
      { name: { contains: q.q, mode: 'insensitive' } },
    ];
  }
  if (q.role) where.role = q.role;
  if (q.status === 'suspended') where.suspendedAt = { not: null };
  if (q.status === 'active') where.suspendedAt = null;
  if (q.verified) where.isEmailVerified = q.verified === 'yes';
  return where;
}

export function userOrderBy(sort: AdminUserListQuery['sort']): Prisma.UserOrderByWithRelationInput[] {
  switch (sort) {
    case 'oldest':
      return [{ createdAt: 'asc' }];
    case 'name':
      return [{ name: 'asc' }, { createdAt: 'desc' }];
    case 'last-login':
      return [{ lastLoginAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }];
    default:
      return [{ createdAt: 'desc' }];
  }
}

/** Start of a YYYY-MM-DD day in the admin time zone, as a UTC Date. */
function zonedDayStart(day: string): Date {
  // Offset of ADMIN_TIME_ZONE at that date (handles zones with DST too).
  const probe = new Date(`${day}T00:00:00Z`);
  const local = new Date(probe.toLocaleString('en-US', { timeZone: ADMIN_TIME_ZONE }));
  const utc = new Date(probe.toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(probe.getTime() - (local.getTime() - utc.getTime()));
}

export function auditWhere(q: AdminAuditQuery): Prisma.AuditLogWhereInput {
  const where: Prisma.AuditLogWhereInput = {};
  if (q.action) where.action = q.action;
  if (q.q) {
    where.OR = [
      { user: { email: { contains: q.q, mode: 'insensitive' } } },
      { user: { name: { contains: q.q, mode: 'insensitive' } } },
      { ipAddress: { contains: q.q } },
    ];
  }
  if (q.from || q.to) {
    where.createdAt = {};
    if (q.from) where.createdAt.gte = zonedDayStart(q.from);
    if (q.to) where.createdAt.lt = new Date(zonedDayStart(q.to).getTime() + 86_400_000);
  }
  return where;
}

/** Turns parsed query values back into string params for links (pagination, export). */
export function toParams(q: Record<string, string | number | undefined>): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(q)) {
    if (k === 'page') continue;
    if (v === undefined || v === '') continue;
    if (k === 'sort' && v === 'newest') continue;
    out[k] = String(v);
  }
  return out;
}
