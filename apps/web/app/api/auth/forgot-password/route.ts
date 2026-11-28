import { NextResponse, after } from 'next/server';
import { forgotPasswordSchema } from '@platform/validation';
import { getRequestMeta } from '@/lib/auth-server';
import { getAppOrigin, issueResetLink } from '@/lib/password-reset';

// Same answer, with the same timing, whether or not the account exists, so
// this endpoint cannot be used to discover registered emails.
const GENERIC_RESPONSE = {
  success: true,
  message: 'If an account exists for that email, a password reset link has been sent.',
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const origin = getAppOrigin(request);
  if (!origin) {
    console.error('[password-reset] APP_URL must be set in production to build reset links.');
    return NextResponse.json(GENERIC_RESPONSE);
  }

  const { email } = parsed.data;
  const meta = getRequestMeta(request);

  // Lookup, token issue and SMTP all run after the response is sent.
  after(() =>
    issueResetLink(email, origin, meta).catch((error) =>
      console.error('[password-reset] Failed to issue reset link:', error)
    )
  );

  return NextResponse.json(GENERIC_RESPONSE);
}
