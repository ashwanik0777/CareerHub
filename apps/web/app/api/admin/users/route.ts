import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma, Prisma } from '@platform/db';
import { Role } from '@platform/types';
import { adminCreateUserSchema } from '@platform/validation';
import { adminAudit, assignableRoles, requireAdminApi } from '@/lib/admin';
import { getRequestMeta } from '@/lib/auth-server';
import { getAppOrigin, issueResetLink } from '@/lib/password-reset';

/** Creates an account on someone's behalf (e.g. onboarding a recruiter or a moderator). */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;
  const { actor } = auth;

  const body = await request.json().catch(() => null);
  const parsed = adminCreateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  const input = parsed.data;

  if (!assignableRoles(actor).includes(input.role as Role)) {
    return NextResponse.json({ error: 'You cannot create accounts with that role.' }, { status: 403 });
  }

  try {
    const passwordHash = await bcrypt.hash(input.password, 10);
    let user;
    try {
      user = await prisma.user.create({
        data: {
          email: input.email,
          name: input.name,
          passwordHash,
          role: input.role,
          isEmailVerified: input.markVerified,
          profile: { create: {} },
          settings: { create: {} },
          subscription: { create: { tier: input.tier, isActive: true } },
        },
        select: { id: true, email: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        return NextResponse.json(
          { error: 'Validation failed', details: { email: ['An account with this email already exists'] } },
          { status: 400 }
        );
      }
      throw e;
    }

    await adminAudit(request, actor, 'ADMIN_USER_CREATED', user.id, {
      email: user.email,
      role: input.role,
      tier: input.tier,
    });

    let resetNote = '';
    if (input.sendResetLink) {
      const origin = getAppOrigin(request);
      if (origin) {
        await issueResetLink(user.email, origin, getRequestMeta(request));
        resetNote = ' A set-password link was sent.';
      } else {
        resetNote = ' APP_URL is not set, so no set-password link was sent.';
      }
    }

    return NextResponse.json({ success: true, id: user.id, message: `Account created for ${user.email}.${resetNote}` });
  } catch (error) {
    console.error('Admin create user error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
