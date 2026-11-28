import { prisma } from '@platform/db';
import { adminAuditQuerySchema } from '@platform/validation';
import { adminAudit, csvResponse, requireAdminApi } from '@/lib/admin';
import { EXPORT_LIMIT, auditWhere } from '@/lib/admin-queries';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;

  const query = adminAuditQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
  const logs = await prisma.auditLog.findMany({
    where: auditWhere(query),
    orderBy: { createdAt: 'desc' },
    take: EXPORT_LIMIT,
    select: {
      id: true,
      createdAt: true,
      action: true,
      targetId: true,
      ipAddress: true,
      userAgent: true,
      details: true,
      user: { select: { email: true } },
    },
  });

  await adminAudit(request, auth.actor, 'ADMIN_AUDIT_EXPORTED', null, { count: logs.length, filters: query });

  return csvResponse(
    `audit-log-${new Date().toISOString().slice(0, 10)}.csv`,
    ['id', 'time', 'action', 'user_email', 'target_user_id', 'ip_address', 'user_agent', 'details'],
    logs.map((l) => [l.id, l.createdAt, l.action, l.user?.email ?? '', l.targetId ?? '', l.ipAddress ?? '', l.userAgent ?? '', l.details ?? ''])
  );
}
