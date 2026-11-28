'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2, Lock, Mail, UserRound } from 'lucide-react';
import { registerSchema } from '@platform/validation';
import { AuthError, AuthHeader, AuthInput } from '@/components/auth/auth-header';
import { PasswordInput } from '@/components/password-input';
import { authButtonClass, authLabelClass, authLinkClass } from '@/components/auth/styles';

export default function RegisterPage() {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = registerSchema.safeParse({ name, email, password });
    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      setError(Object.values(fieldErrors).flat().join(', ') || 'Invalid inputs');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        setError('Too many attempts. Please wait a minute and try again.');
        setLoading(false);
        return;
      }
      if (!res.ok) {
        const details = data.details ? Object.values(data.details as Record<string, string[]>).flat().join(', ') : '';
        setError(details || data.error || 'Registration failed');
        setLoading(false);
        return;
      }

      router.push('/dashboard/profile');
      router.refresh();
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeader title="Create your account" />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && <AuthError>{error}</AuthError>}

        <div className="space-y-2">
          <label htmlFor="name" className={authLabelClass}>Full name</label>
          <AuthInput
            id="name"
            type="text"
            icon={<UserRound />}
            autoComplete="name"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            disabled={loading}
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className={authLabelClass}>Email address</label>
          <AuthInput
            id="email"
            type="email"
            icon={<Mail />}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            disabled={loading}
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className={authLabelClass}>Password</label>
          <PasswordInput
            id="password"
            leadingIcon={<Lock />}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            disabled={loading}
            showStrength
            required
          />
        </div>

        <button type="submit" className={authButtonClass} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          <span>{loading ? 'Creating account…' : 'Create account'}</span>
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Already have an account?{' '}
        <Link href="/login" className={authLinkClass}>
          Sign in
        </Link>
      </p>
    </>
  );
}
