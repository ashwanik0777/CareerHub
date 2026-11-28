import { randomBytes } from 'crypto';
import { prisma } from '@platform/db';
import { BRANDING } from '@platform/utils';
import { hashSecret } from './api-keys';
import { isMailConfigured, sendMail } from './mailer';

/** How long a reset link stays valid. */
export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

/** Minimum gap between two reset emails for the same account (anti email-bombing). */
export const RESET_REQUEST_COOLDOWN_MS = 60 * 1000;

/** 256-bit random, URL-safe. Only its SHA-256 (hashSecret) is stored. */
export function generateResetToken(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * Origin used to build the link inside the email.
 *
 * Production requires APP_URL: taking the origin from the request's Host
 * header would let an attacker trigger a reset for a victim with a forged
 * Host and receive the token on their own domain (reset-link poisoning).
 * In development the request origin (http://localhost:3000) is fine.
 */
export function getAppOrigin(request: Request): string | null {
  const configured = process.env.APP_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      console.error('[password-reset] APP_URL is not a valid URL.');
      return null;
    }
  }
  if (process.env.NODE_ENV === 'production') return null;
  return new URL(request.url).origin;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Emails the reset link. Without SMTP, development prints the link to the
 * server terminal so the flow can be used locally; production only logs that
 * nothing was sent (a reset link in production logs would be a credential).
 */
export async function deliverResetLink(user: { email: string; name: string }, link: string): Promise<void> {
  const minutes = Math.round(RESET_TOKEN_TTL_MS / 60000);

  if (!isMailConfigured()) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(
        `\n[password-reset] SMTP is not configured, so no email was sent.\n` +
          `[password-reset] Reset link for ${user.email} (valid ${minutes} min):\n${link}\n`
      );
    } else {
      console.warn('[password-reset] SMTP_HOST is not set; a password reset email could not be sent.');
    }
    return;
  }

  const name = user.name || 'there';
  await sendMail({
    to: user.email,
    subject: `Reset your ${BRANDING.name} password`,
    text:
      `Hi ${name},\n\n` +
      `We received a request to reset the password for your ${BRANDING.name} account.\n` +
      `Open this link to choose a new password (valid for ${minutes} minutes):\n\n${link}\n\n` +
      `If you did not ask for this, you can ignore this email; your password will not change.\n`,
    html:
      `<p>Hi ${escapeHtml(name)},</p>` +
      `<p>We received a request to reset the password for your ${escapeHtml(BRANDING.name)} account.</p>` +
      `<p><a href="${escapeHtml(link)}">Choose a new password</a> (valid for ${minutes} minutes).</p>` +
      `<p>If you did not ask for this, you can ignore this email; your password will not change.</p>`,
  });
}

export type ResetLinkResult = 'sent' | 'cooldown' | 'no-user';

/**
 * Issues a fresh single-use reset token for `email` and emails the link.
 * Used by the public forgot-password endpoint (after the response is sent)
 * and by admins from the user detail page.
 */
export async function issueResetLink(
  email: string,
  origin: string,
  meta: { userAgent?: string; ipAddress?: string }
): Promise<ResetLinkResult> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true },
  });
  if (!user) return 'no-user';

  // One email per account per cooldown window, even across IPs.
  const recent = await prisma.passwordResetToken.findFirst({
    where: { userId: user.id, createdAt: { gt: new Date(Date.now() - RESET_REQUEST_COOLDOWN_MS) } },
    select: { id: true },
  });
  if (recent) return 'cooldown';

  const token = generateResetToken();

  // Only the newest link is valid: older unused tokens are dropped.
  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashSecret(token),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'PASSWORD_RESET_REQUESTED',
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        details: 'Password reset link issued.',
      },
    }),
  ]);

  await deliverResetLink(user, `${origin}/reset-password?token=${encodeURIComponent(token)}`);
  return 'sent';
}
