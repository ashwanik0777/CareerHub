import { NextResponse } from 'next/server';
import { prisma } from '@platform/db';
import { Role } from '@platform/types';
import { adminDeleteUserSchema, adminUserActionSchema } from '@platform/validation';
import { ROLE_LABELS, adminAudit, assignableRoles, canManage, isLastSuperAdmin, requireAdminApi } from '@/lib/admin';
import { getRequestMeta } from '@/lib/auth-server';
import { isMailConfigured } from '@/lib/mailer';
import { getAppOrigin, issueResetLink } from '@/lib/password-reset';

type Ctx = { params: Promise<{ id: string }> };

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

async function loadTarget(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, suspendedAt: true, isEmailVerified: true },
  });
}

function forbiddenMessage(actorId: string, targetId: string) {
  return actorId === targetId
    ? 'You cannot change your own account from the admin console. Use your account settings instead.'
    : 'Only a super admin can manage admin accounts.';
}

/** Performs one admin action on a user. */
export async function POST(request: Request, { params }: Ctx) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;
  const { actor } = auth;
  const { id } = await params;

  const body = await request.json().catch(() => null);
  const parsed = adminUserActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const target = await loadTarget(id);
    if (!target) return fail('User not found', 404);
    if (!canManage(actor, target)) return fail(forbiddenMessage(actor.id, target.id), 403);

    const action = parsed.data;
    switch (action.action) {
      case 'set-role': {
        if (!assignableRoles(actor).includes(action.role as Role)) {
          return fail('You cannot assign that role.', 403);
        }
        if (action.role === target.role) return NextResponse.json({ success: true, message: 'Role unchanged.' });
        if (target.role === Role.SUPERADMIN && (await isLastSuperAdmin(target.id))) {
          return fail('This is the last active super admin. Promote someone else first.', 409);
        }
        await prisma.user.update({ where: { id: target.id }, data: { role: action.role } });
        await adminAudit(request, actor, 'ADMIN_ROLE_CHANGED', target.id, {
          email: target.email,
          from: target.role,
          to: action.role,
        });
        return NextResponse.json({ success: true, message: `Role changed to ${ROLE_LABELS[action.role as Role]}.` });
      }

      case 'set-plan': {
        const before = await prisma.subscription.findUnique({ where: { userId: target.id }, select: { tier: true } });
        await prisma.subscription.upsert({
          where: { userId: target.id },
          create: { userId: target.id, tier: action.tier, isActive: true },
          update: { tier: action.tier, isActive: true },
        });
        await adminAudit(request, actor, 'ADMIN_PLAN_CHANGED', target.id, {
          email: target.email,
          from: before?.tier ?? 'FREE',
          to: action.tier,
        });
        return NextResponse.json({ success: true, message: `Plan set to ${action.tier.toLowerCase()}.` });
      }

      case 'set-verified': {
        await prisma.user.update({ where: { id: target.id }, data: { isEmailVerified: action.verified } });
        await adminAudit(request, actor, action.verified ? 'ADMIN_EMAIL_VERIFIED' : 'ADMIN_EMAIL_UNVERIFIED', target.id, {
          email: target.email,
        });
        return NextResponse.json({
          success: true,
          message: action.verified ? 'Email marked as verified.' : 'Email marked as unverified.',
        });
      }

      case 'suspend': {
        if (target.suspendedAt) return fail('This account is already suspended.', 409);
        if (target.role === Role.SUPERADMIN && (await isLastSuperAdmin(target.id))) {
          return fail('The last active super admin cannot be suspended.', 409);
        }
        const [, revoked] = await prisma.$transaction([
          prisma.user.update({
            where: { id: target.id },
            data: { suspendedAt: new Date(), suspendedReason: action.reason },
          }),
          prisma.session.deleteMany({ where: { userId: target.id } }),
        ]);
        await adminAudit(request, actor, 'ADMIN_USER_SUSPENDED', target.id, {
          email: target.email,
          reason: action.reason,
          sessionsRevoked: revoked.count,
        });
        return NextResponse.json({ success: true, message: 'Account suspended and signed out everywhere.' });
      }

      case 'reactivate': {
        if (!target.suspendedAt) return fail('This account is not suspended.', 409);
        await prisma.user.update({
          where: { id: target.id },
          data: { suspendedAt: null, suspendedReason: null },
        });
        await adminAudit(request, actor, 'ADMIN_USER_REACTIVATED', target.id, { email: target.email });
        return NextResponse.json({ success: true, message: 'Account reactivated.' });
      }

      case 'revoke-sessions': {
        const revoked = await prisma.session.deleteMany({ where: { userId: target.id } });
        await adminAudit(request, actor, 'ADMIN_SESSIONS_REVOKED', target.id, {
          email: target.email,
          count: revoked.count,
        });
        return NextResponse.json({
          success: true,
          message: revoked.count
            ? `Signed out of ${revoked.count} session${revoked.count === 1 ? '' : 's'}.`
            : 'There were no active sessions.',
        });
      }

      case 'send-reset-link': {
        if (target.suspendedAt) return fail('Reactivate the account before sending a reset link.', 409);
        const origin = getAppOrigin(request);
        if (!origin) return fail('APP_URL is not configured on the server, so reset links cannot be built.', 500);
        const result = await issueResetLink(target.email, origin, getRequestMeta(request));
        if (result === 'cooldown') return fail('A reset link was sent less than a minute ago. Try again shortly.', 429);
        await adminAudit(request, actor, 'ADMIN_RESET_LINK_SENT', target.id, { email: target.email });
        const viaEmail = isMailConfigured();
        return NextResponse.json({
          success: true,
          message: viaEmail
            ? `Reset link emailed to ${target.email}.`
            : process.env.NODE_ENV === 'production'
              ? 'SMTP is not configured, so the email could not be sent.'
              : 'SMTP is not configured: the reset link was printed in the server terminal.',
        });
      }

      case 'update-profile': {
        if (action.name === target.name) return NextResponse.json({ success: true, message: 'Name unchanged.' });
        await prisma.user.update({ where: { id: target.id }, data: { name: action.name } });
        await adminAudit(request, actor, 'ADMIN_PROFILE_UPDATED', target.id, {
          email: target.email,
          from: target.name,
          to: action.name,
        });
        return NextResponse.json({ success: true, message: 'Name updated.' });
      }
    }
  } catch (error) {
    console.error('Admin user action error:', error);
    return fail('Internal Server Error', 500);
  }
}

/** Permanently deletes a user. The admin must re-type the user's email. */
export async function DELETE(request: Request, { params }: Ctx) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;
  const { actor } = auth;
  const { id } = await params;

  const body = await request.json().catch(() => null);
  const parsed = adminDeleteUserSchema.safeParse(body);
  if (!parsed.success) return fail('Type the user’s email address to confirm.', 400);

  try {
    const target = await loadTarget(id);
    if (!target) return fail('User not found', 404);
    if (!canManage(actor, target)) return fail(forbiddenMessage(actor.id, target.id), 403);
    if (parsed.data.confirmEmail !== target.email) return fail('The email you typed does not match this account.', 400);
    if (target.role === Role.SUPERADMIN && (await isLastSuperAdmin(target.id))) {
      return fail('The last active super admin cannot be deleted.', 409);
    }

    // Audit first, so the record exists even though the user row (and its
    // own logs' user link) goes away.
    await adminAudit(request, actor, 'ADMIN_USER_DELETED', target.id, {
      email: target.email,
      name: target.name,
      role: target.role,
    });
    await prisma.user.delete({ where: { id: target.id } });

    return NextResponse.json({ success: true, message: `${target.email} was deleted.` });
  } catch (error) {
    console.error('Admin delete user error:', error);
    return fail('Internal Server Error', 500);
  }
}
