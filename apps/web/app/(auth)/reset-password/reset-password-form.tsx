'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Link2Off, Loader2, Lock } from 'lucide-react';
import { resetPasswordSchema } from '@platform/validation';
import { AuthError, AuthHeader, AuthStatusIcon } from '@/components/auth/auth-header';
import { PasswordInput } from '@/components/password-input';
import { authButtonClass, authLabelClass } from '@/components/auth/styles';

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [linkInvalid, setLinkInvalid] = React.useState(!token);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = resetPasswordSchema.safeParse({ token, password, confirmPassword });
    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      if (fieldErrors.token) {
        setLinkInvalid(true);
        return;
      }
      setError(Object.values(fieldErrors).flat().join(', ') || 'Invalid input');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      });
      if (res.status === 429) {
        setError('Too many attempts. Please wait a minute and try again.');
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.details) setError(Object.values(data.details as Record<string, string[]>).flat().join(', '));
        else if (res.status === 400) setLinkInvalid(true);
        else setError(data.error || 'Something went wrong. Please try again.');
        return;
      }
      setDone(true);
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <>
        <AuthHeader
          title="Password updated"
          icon={
            <AuthStatusIcon tone="success">
              <CheckCircle2 className="h-6 w-6" />
            </AuthStatusIcon>
          }
        />
        <p className="mb-6 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-600 ring-1 ring-inset ring-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800">
          Every device has been signed out. Sign in with your new password.
        </p>
        <Link href="/login" className={authButtonClass}>
          <span>Continue to sign in</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </>
    );
  }

  if (linkInvalid) {
    return (
      <>
        <AuthHeader
          title="This link has expired"
          icon={
            <AuthStatusIcon tone="warning">
              <Link2Off className="h-6 w-6" />
            </AuthStatusIcon>
          }
        />
        <p className="mb-6 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-600 ring-1 ring-inset ring-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800">
          Reset links work once and expire after 30 minutes.
        </p>
        <Link href="/forgot-password" className={authButtonClass}>
          Request a new link
        </Link>
        <Link href="/login" className="mt-6 block text-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
          Back to sign in
        </Link>
      </>
    );
  }

  return (
    <>
      <AuthHeader title="Choose a new password" />
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && <AuthError>{error}</AuthError>}
        <div className="space-y-2">
          <label htmlFor="password" className={authLabelClass}>New password</label>
          <PasswordInput
            id="password"
            leadingIcon={<Lock />}
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            maxLength={128}
            disabled={loading}
            showStrength
            required
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className={authLabelClass}>Confirm password</label>
          <PasswordInput
            id="confirmPassword"
            leadingIcon={<Lock />}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat the new password"
            maxLength={128}
            disabled={loading}
            required
          />
        </div>
        <button type="submit" className={authButtonClass} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{loading ? 'Updating…' : 'Update password'}</span>
        </button>
      </form>
    </>
  );
}
