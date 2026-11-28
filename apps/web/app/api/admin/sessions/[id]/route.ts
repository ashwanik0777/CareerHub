import { NextResponse } from 'next/server';
import { prisma } from '@platform/db';
import { adminAudit, canManage, requireAdminApi } from '@/lib/admin';

/** Signs one session out. Same permission rules as other user actions. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;
  const { id } = await params;

  try {
    const session = await prisma.session.findUnique({
      where: { id },
      select: { id: true, ipAddress: true, user: { select: { id: true, email: true, role: true } } },
    });
    if (!session) return NextResponse.json({ error: 'Session not found (it may have already ended).' }, { status: 404 });
    if (!canManage(auth.actor, session.user)) {
      return NextResponse.json(
        {
          error:
            session.user.id === auth.actor.id
              ? 'Use “Sign out” to end your own session.'
              : 'Only a super admin can manage admin accounts.',
        },
        { status: 403 }
      );
    }

    await prisma.session.deleteMany({ where: { id: session.id } });
    await adminAudit(request, auth.actor, 'ADMIN_SESSION_REVOKED', session.user.id, {
      email: session.user.email,
      ipAddress: session.ipAddress,
    });
    return NextResponse.json({ success: true, message: 'Session signed out.' });
  } catch (error) {
    console.error('Admin revoke session error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
