'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Crown, RefreshCw, Shield, ShieldCheck, UserPlus, UserRound } from 'lucide-react';
import { cn } from '@platform/ui';
import { PasswordInput } from '@/components/password-input';
import { toast } from '@/components/admin/toaster';
import { btn, field } from '@/components/admin/ui';

const ROLE_OPTIONS: Record<string, { label: string; icon: typeof UserRound }> = {
  USER: { label: 'User', icon: UserRound },
  MODERATOR: { label: 'Moderator', icon: Shield },
  ADMIN: { label: 'Admin', icon: ShieldCheck },
  SUPERADMIN: { label: 'Super admin', icon: Crown },
};

const PLANS = [
  { value: 'FREE', label: 'Free' },
  { value: 'PRO', label: 'Pro' },
  { value: 'ENTERPRISE', label: 'Enterprise' },
];

/** 16 random characters from an unambiguous alphabet, generated in the browser. */
function generatePassword(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint32Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-4 border-t border-zinc-100 py-6 first:border-t-0 first:pt-0 last:pb-0 dark:border-zinc-800 md:grid-cols-3 md:gap-8">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">{title}</h3>
      <div className="space-y-4 md:col-span-2">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg px-1 py-1">
      <span className="text-sm text-zinc-700 dark:text-zinc-300">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-5 w-9 flex-none items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
          checked ? 'bg-indigo-600' : 'bg-zinc-200 dark:bg-zinc-700'
        )}
      >
        <span className={cn('inline-block h-4 w-4 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-0.5')} />
      </button>
    </label>
  );
}

export function CreateUserForm({ roles }: { roles: string[] }) {
  const router = useRouter();
  const [form, setForm] = React.useState({
    name: '',
    email: '',
    role: 'USER',
    tier: 'FREE',
    password: '',
    markVerified: false,
    sendResetLink: false,
  });
  const [errors, setErrors] = React.useState<Record<string, string[]>>({});
  const [saving, setSaving] = React.useState(false);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSaving(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.details) setErrors(data.details);
        toast('error', data.details ? 'Please fix the highlighted fields.' : data.error || 'Could not create the user.');
        return;
      }
      toast('success', data.message || 'User created.');
      router.push(`/admin/users/${data.id}`);
      router.refresh();
    } catch {
      toast('error', 'Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const err = (k: string) => (errors[k]?.length ? <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors[k]!.join(', ')}</p> : null);
  const label = 'mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300';

  return (
    <form onSubmit={submit} noValidate>
      <Section title="Identity">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={label}>Full name</label>
            <input id="name" className={field} value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={100} placeholder="Jane Doe" autoFocus />
            {err('name')}
          </div>
          <div>
            <label htmlFor="email" className={label}>Email address</label>
            <input id="email" type="email" className={field} value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="off" placeholder="jane@company.com" />
            {err('email')}
          </div>
        </div>
      </Section>

      <Section title="Access">
        <div>
          <span className={label}>Role</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Role">
            {Object.entries(ROLE_OPTIONS).map(([value, { label: text, icon: Icon }]) => {
              const allowed = roles.includes(value);
              const on = form.role === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={!allowed}
                  title={allowed ? undefined : 'Only a super admin can assign this role'}
                  onClick={() => set('role', value)}
                  className={cn(
                    'flex flex-col items-start gap-2 rounded-xl p-3 text-left text-sm font-medium ring-1 ring-inset transition-all',
                    on
                      ? 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500 dark:bg-indigo-500/10 dark:text-indigo-300'
                      : 'bg-white text-zinc-700 ring-zinc-200 hover:ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:ring-zinc-600',
                    !allowed && 'cursor-not-allowed opacity-40 hover:ring-zinc-200'
                  )}
                >
                  <Icon className={cn('h-4 w-4', on ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400')} />
                  {text}
                </button>
              );
            })}
          </div>
          {err('role')}
        </div>
        <div>
          <span className={label}>Plan</span>
          <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800/80" role="radiogroup" aria-label="Plan">
            {PLANS.map((p) => {
              const on = form.tier === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set('tier', p.value)}
                  className={cn(
                    'h-8 rounded-md px-3.5 text-sm font-medium transition-all',
                    on ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-950/5 dark:bg-zinc-700 dark:text-white' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
      </Section>

      <Section title="Sign-in">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Temporary password</label>
            <button type="button" onClick={() => set('password', generatePassword())} className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
              <RefreshCw className="h-3 w-3" /> Generate
            </button>
          </div>
          <PasswordInput id="password" appearance="console" autoComplete="new-password" value={form.password} onChange={(e) => set('password', e.target.value)} showStrength />
          {err('password')}
        </div>
        <div className="divide-y divide-zinc-100 rounded-xl ring-1 ring-inset ring-zinc-200 dark:divide-zinc-800 dark:ring-zinc-800">
          <div className="px-3 py-2">
            <Toggle checked={form.sendResetLink} onChange={(v) => set('sendResetLink', v)} label="Email a set-password link" />
          </div>
          <div className="px-3 py-2">
            <Toggle checked={form.markVerified} onChange={(v) => set('markVerified', v)} label="Mark email as verified" />
          </div>
        </div>
      </Section>

      <div className="mt-6 flex justify-end gap-2 border-t border-zinc-100 pt-5 dark:border-zinc-800">
        <button type="button" onClick={() => router.back()} className={btn.secondary}>
          Cancel
        </button>
        <button type="submit" disabled={saving} className={btn.primary}>
          {saving ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <UserPlus className="h-4 w-4" />}
          Create user
        </button>
      </div>
    </form>
  );
}
