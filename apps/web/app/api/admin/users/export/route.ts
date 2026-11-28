import { prisma } from '@platform/db';
import { adminUserListQuerySchema } from '@platform/validation';
import { adminAudit, csvResponse, requireAdminApi } from '@/lib/admin';
import { EXPORT_LIMIT, userOrderBy, userWhere } from '@/lib/admin-queries';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;

  const query = adminUserListQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
  const users = await prisma.user.findMany({
    where: userWhere(query),
    orderBy: userOrderBy(query.sort),
    take: EXPORT_LIMIT,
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
    },
  });

  await adminAudit(request, auth.actor, 'ADMIN_USERS_EXPORTED', null, { count: users.length, filters: query });

  const stamp = new Date().toISOString().slice(0, 10);
  return csvResponse(
    `users-${stamp}.csv`,
    ['id', 'name', 'email', 'role', 'plan', 'email_verified', 'status', 'suspended_reason', 'last_sign_in', 'joined'],
    users.map((u) => [
      u.id,
      u.name,
      u.email,
      u.role,
      u.subscription?.isActive ? u.subscription.tier : 'FREE',
      u.isEmailVerified ? 'yes' : 'no',
      u.suspendedAt ? 'suspended' : 'active',
      u.suspendedReason ?? '',
      u.lastLoginAt,
      u.createdAt,
    ])
  );
}
