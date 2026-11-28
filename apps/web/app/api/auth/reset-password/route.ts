import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@platform/db';
import { resetPasswordSchema } from '@platform/validation';
import { hashSecret } from '@/lib/api-keys';
import { getRequestMeta } from '@/lib/auth-server';

const INVALID_LINK = 'This reset link is invalid or has expired. Please request a new one.';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const tokenHash = hashSecret(parsed.data.token);
    const now = new Date();

    // Cheap lookup first so invalid links never cost a bcrypt hash.
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, usedAt: true, expiresAt: true },
    });
    if (!record || record.usedAt || record.expiresAt <= now) {
      return NextResponse.json({ error: INVALID_LINK }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const { userAgent, ipAddress } = getRequestMeta(request);

    const updated = await prisma.$transaction(async (tx) => {
      // Atomic claim: of two concurrent submits with the same link, only one wins.
      const claimed = await tx.passwordResetToken.updateMany({
        where: { id: record.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) return false;

      await tx.user.update({
        where: { id: record.userId },
        // Following the emailed link proves the user controls this address.
        data: { passwordHash, isEmailVerified: true },
      });
      await tx.passwordResetToken.deleteMany({ where: { userId: record.userId, id: { not: record.id } } });
      // Whoever knew the old password is logged out everywhere.
      await tx.session.deleteMany({ where: { userId: record.userId } });
      await tx.auditLog.create({
        data: {
          userId: record.userId,
          action: 'PASSWORD_RESET',
          ipAddress,
          userAgent,
          details: 'Password reset via emailed link; all sessions revoked.',
        },
      });
      return true;
    });

    if (!updated) {
      return NextResponse.json({ error: INVALID_LINK }, { status: 400 });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.delete('session_token');
    return response;
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
