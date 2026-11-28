'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Mail, MailCheck } from 'lucide-react';
import { forgotPasswordSchema } from '@platform/validation';
import { AuthError, AuthHeader, AuthInput, AuthStatusIcon } from '@/components/auth/auth-header';
import { authButtonClass, authLabelClass, authSecondaryButtonClass } from '@/components/auth/styles';

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [sentTo, setSentTo] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = forgotPasswordSchema.safeParse({ email });
    if (!validation.success) {
      setError(validation.error.flatten().fieldErrors.email?.[0] ?? 'Invalid email address');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: validation.data.email }),
      });
      if (res.status === 429) {
        setError('Too many attempts. Please wait a minute and try again.');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Something went wrong. Please try again.');
        return;
      }
      setSentTo(validation.data.email);
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const backLink = (
    <Link
      href="/login"
      className="mt-8 flex items-center justify-center gap-1.5 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
    >
      <ArrowLeft className="h-4 w-4" /> Back to sign in
    </Link>
  );

  if (sentTo) {
    return (
      <>
        <AuthHeader
          title="Check your inbox"
          icon={
            <AuthStatusIcon tone="success">
              <MailCheck className="h-6 w-6" />
            </AuthStatusIcon>
          }
        />
        <div className="space-y-3 rounded-xl bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-600 ring-1 ring-inset ring-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800">
          <p>
            If an account exists for <span className="font-medium text-zinc-900 dark:text-white">{sentTo}</span>, a reset link is on its way. It
            expires in 30 minutes.
          </p>
          {process.env.NODE_ENV !== 'production' && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Development without SMTP: the link is printed in the terminal running <code className="font-mono">pnpm dev</code>.
            </p>
          )}
        </div>
        <button type="button" className={`${authSecondaryButtonClass} mt-6`} onClick={() => setSentTo(null)}>
          Use a different email
        </button>
        {backLink}
      </>
    );
  }

  return (
    <>
      <AuthHeader title="Reset your password" />
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && <AuthError>{error}</AuthError>}
        <div className="space-y-2">
          <label htmlFor="email" className={authLabelClass}>Email address</label>
          <AuthInput
            id="email"
            type="email"
            icon={<Mail />}
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            disabled={loading}
            required
          />
        </div>
        <button type="submit" className={authButtonClass} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{loading ? 'Sending…' : 'Send reset link'}</span>
        </button>
      </form>
      {backLink}
    </>
  );
}
