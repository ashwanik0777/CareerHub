import nodemailer from 'nodemailer';

/**
 * Outgoing email over plain SMTP, so any provider works (Gmail app password,
 * Brevo, Resend/SES/Mailgun SMTP, a company relay, ...).
 *
 * Configured from the repo-root .env:
 *   SMTP_HOST, SMTP_PORT (default 587), SMTP_SECURE ("true" for implicit TLS;
 *   defaults to true only on port 465), SMTP_USER, SMTP_PASS, MAIL_FROM
 *   (defaults to SMTP_USER).
 *
 * When SMTP_HOST is not set, mail is simply not sent and callers decide what
 * to do instead (see password-reset.ts).
 */

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

type Transport = ReturnType<typeof nodemailer.createTransport>;

let cachedTransport: Transport | null = null;

export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST);
}

function getTransport(): Transport | null {
  if (!isMailConfigured()) return null;
  if (cachedTransport) return cachedTransport;

  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  const user = process.env.SMTP_USER;

  cachedTransport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: user ? { user, pass: process.env.SMTP_PASS ?? '' } : undefined,
    // Messages are built from our own templates; never let one pull in local
    // files or remote URLs.
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return cachedTransport;
}

/** Sends a message. Returns false when SMTP is not configured. */
export async function sendMail(message: MailMessage): Promise<boolean> {
  const transport = getTransport();
  if (!transport) return false;

  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  if (!from) throw new Error('MAIL_FROM (or SMTP_USER) must be set to send email.');

  await transport.sendMail({ from, ...message });
  return true;
}
