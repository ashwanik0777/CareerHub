import { NextResponse } from 'next/server';
import { prisma } from '@platform/db';
import { adminAudit, requireAdminApi } from '@/lib/admin';

/** Deletes rows that can never be used again: expired sessions, reset tokens and OAuth codes. */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;

  try {
    const now = new Date();
    const [sessions, resetTokens, authCodes] = await prisma.$transaction([
      prisma.session.deleteMany({ where: { expiresAt: { lt: now } } }),
      prisma.passwordResetToken.deleteMany({ where: { OR: [{ expiresAt: { lt: now } }, { usedAt: { not: null } }] } }),
      prisma.oauthAuthorizationCode.deleteMany({ where: { expiresAt: { lt: now } } }),
    ]);

    await adminAudit(request, auth.actor, 'ADMIN_MAINTENANCE_RUN', null, {
      expiredSessions: sessions.count,
      resetTokens: resetTokens.count,
      oauthCodes: authCodes.count,
    });

    const total = sessions.count + resetTokens.count + authCodes.count;
    return NextResponse.json({
      success: true,
      message: total
        ? `Cleaned up ${sessions.count} expired session(s), ${resetTokens.count} reset token(s) and ${authCodes.count} OAuth code(s).`
        : 'Nothing to clean up.',
    });
  } catch (error) {
    console.error('Admin maintenance error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
