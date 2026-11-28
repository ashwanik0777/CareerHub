import { NextResponse } from 'next/server';
import { prisma } from '@platform/db';
import { adminAudit, canManage, requireAdminApi } from '@/lib/admin';

/** Revokes (deletes) an API key or OAuth access token. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;
  const { id } = await params;

  try {
    const key = await prisma.apiKey.findUnique({
      where: { id },
      select: { id: true, name: true, keyPrefix: true, user: { select: { id: true, email: true, role: true } } },
    });
    if (!key) return NextResponse.json({ error: 'API key not found.' }, { status: 404 });
    if (!canManage(auth.actor, key.user)) {
      return NextResponse.json(
        {
          error:
            key.user.id === auth.actor.id
              ? 'Manage your own keys from your account.'
              : 'Only a super admin can manage admin accounts.',
        },
        { status: 403 }
      );
    }

    await prisma.apiKey.deleteMany({ where: { id: key.id } });
    await adminAudit(request, auth.actor, 'ADMIN_API_KEY_REVOKED', key.user.id, {
      email: key.user.email,
      key: `${key.keyPrefix}…`,
      name: key.name,
    });
    return NextResponse.json({ success: true, message: 'API key revoked.' });
  } catch (error) {
    console.error('Admin revoke API key error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
