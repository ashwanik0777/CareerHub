'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import { loginSchema } from '@platform/validation';
import { AuthError, AuthHeader, AuthInput } from '@/components/auth/auth-header';
import { PasswordInput } from '@/components/password-input';
import { authButtonClass, authLabelClass, authLinkClass } from '@/components/auth/styles';

export default function LoginPage() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = loginSchema.safeParse({ email, password });
    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      setError(Object.values(fieldErrors).flat().join(', ') || 'Invalid inputs');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        setError('Too many sign-in attempts. Please wait a minute and try again.');
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setError(data.error || 'Sign in failed');
        setLoading(false);
        return;
      }

      // Admins and users have separate consoles; the API says which one.
      const target = data.redirectTo === '/admin' ? '/admin' : '/dashboard';
      router.push(target);
      router.refresh();
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeader title="Welcome back" />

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

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className={authLabelClass}>Password</label>
            <Link href="/forgot-password" className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            leadingIcon={<Lock />}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            disabled={loading}
            required
          />
        </div>

        <button type="submit" className={authButtonClass} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          <span>{loading ? 'Signing in…' : 'Sign in'}</span>
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        New here?{' '}
        <Link href="/register" className={authLinkClass}>
          Create an account
        </Link>
      </p>
    </>
  );
}
