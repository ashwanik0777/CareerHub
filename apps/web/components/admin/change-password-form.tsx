'use client';

import * as React from 'react';
import { PasswordInput } from '@/components/password-input';
import { toast } from '@/components/admin/toaster';
import { btn } from '@/components/admin/ui';

/** Uses the same endpoint as the user settings page; other sessions are revoked on success. */
export function ChangePasswordForm() {
  const [form, setForm] = React.useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = React.useState<Record<string, string[]>>({});
  const [saving, setSaving] = React.useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSaving(true);
    try {
      const res = await fetch('/api/settings/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.details) setErrors(data.details);
        toast(
          'error',
          res.status === 429 ? 'Too many attempts. Wait a minute.' : data.details ? 'Please fix the highlighted fields.' : data.error || 'Could not change password.'
        );
        return;
      }
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast('success', 'Password changed. Your other sessions were signed out.');
    } catch {
      toast('error', 'Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const err = (k: string) => (errors[k]?.length ? <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors[k]!.join(', ')}</p> : null);
  const label = 'mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300';
  const filled = form.currentPassword && form.newPassword && form.confirmPassword;

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="currentPassword" className={label}>Current password</label>
        <PasswordInput id="currentPassword" appearance="console" autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} />
        {err('currentPassword')}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="newPassword" className={label}>New password</label>
          <PasswordInput id="newPassword" appearance="console" autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} showStrength />
          {err('newPassword')}
        </div>
        <div>
          <label htmlFor="confirmPassword" className={label}>Confirm new password</label>
          <PasswordInput id="confirmPassword" appearance="console" autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} />
          {err('confirmPassword')}
        </div>
      </div>
      <div className="flex justify-end pt-1">
        <button type="submit" disabled={saving || !filled} className={btn.primary}>
          {saving && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          Update password
        </button>
      </div>
    </form>
  );
}
