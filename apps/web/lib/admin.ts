import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { prisma } from '@platform/db';
import { Role } from '@platform/types';
import { getCurrentUser, getRequestMeta, getSession } from '@/lib/auth-server';
import { ROLE_HIERARCHY, isAdminRole } from '@/lib/auth';

export interface AdminActor {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export const ROLE_LABELS: Record<Role, string> = {
  [Role.USER]: 'User',
  [Role.MODERATOR]: 'Moderator',
  [Role.ADMIN]: 'Admin',
  [Role.SUPERADMIN]: 'Super admin',
};

export const ALL_ROLES: Role[] = [Role.USER, Role.MODERATOR, Role.ADMIN, Role.SUPERADMIN];

function toActor(user: { id: string; email: string; name: string; role: string }): AdminActor {
  return { id: user.id, email: user.email, name: user.name, role: user.role as Role };
}

/**
 * Server components / layouts under /admin: signed-out users go to /login,
 * signed-in non-admins go back to their own dashboard.
 */
export async function requireAdminPage(): Promise<AdminActor> {
  const session = await getSession();
  if (!session) redirect('/login');
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (!isAdminRole(user.role)) redirect('/dashboard');
  return toActor(user);
}

/** Route handlers under /api/admin: returns the actor, or a 401/403 response to send back. */
export async function requireAdminApi(): Promise<{ actor: AdminActor } | { response: NextResponse }> {
  const session = await getSession();
  if (!session) return { response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return { response: NextResponse.json({ error: 'Forbidden: admin access required' }, { status: 403 }) };
  }
  return { actor: toActor(user) };
}

/**
 * Who may act on whom:
 *  - nobody acts on their own account from the admin console (no self-lockout);
 *  - SUPERADMIN manages everyone else;
 *  - ADMIN manages only accounts ranked below ADMIN (users and moderators).
 */
export function canManage(actor: AdminActor, target: { id: string; role: string }): boolean {
  if (actor.id === target.id) return false;
  if (actor.role === Role.SUPERADMIN) return true;
  return (ROLE_HIERARCHY[target.role as Role] ?? 0) < ROLE_HIERARCHY[Role.ADMIN];
}

/** Roles the actor may hand out (create with, or change to). */
export function assignableRoles(actor: AdminActor): Role[] {
  return actor.role === Role.SUPERADMIN ? ALL_ROLES : [Role.USER, Role.MODERATOR];
}

/**
 * The platform must always keep one active super admin. Returns true when
 * removing/demoting/suspending `targetId` would leave none.
 */
export async function isLastSuperAdmin(targetId: string): Promise<boolean> {
  const others = await prisma.user.count({
    where: { role: Role.SUPERADMIN, suspendedAt: null, id: { not: targetId } },
  });
  return others === 0;
}

/** Records an admin action, attributed to the actor and pointing at the target. */
export function adminAudit(
  request: Request,
  actor: AdminActor,
  action: string,
  targetId: string | null,
  details?: Record<string, unknown>
) {
  const { userAgent, ipAddress } = getRequestMeta(request);
  return prisma.auditLog.create({
    data: {
      userId: actor.id,
      action,
      targetId,
      ipAddress,
      userAgent,
      details: details ? JSON.stringify(details) : null,
    },
  });
}

/** Values in exported CSV files: quoted, and neutralised against spreadsheet formula injection. */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let text = value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function csvResponse(filename: string, header: string[], rows: unknown[][]): NextResponse {
  const body = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
  return new NextResponse('﻿' + body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
