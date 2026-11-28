'use client';

import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@platform/ui';
import { authInputClass } from '@/components/auth/styles';

type PasswordInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  /** Show a strength meter under the field (for choosing a new password). */
  showStrength?: boolean;
  /** Visual style: tall auth-page field (default) or the compact console field. */
  appearance?: 'auth' | 'console';
  /** Optional icon shown inside the field on the left. */
  leadingIcon?: React.ReactNode;
};

const consoleInputClass =
  'h-9 w-full rounded-lg border-0 bg-white px-3 text-sm text-zinc-900 shadow-sm ring-1 ring-inset ring-zinc-200 transition placeholder:text-zinc-400 hover:ring-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 dark:bg-zinc-900 dark:text-white dark:ring-zinc-700 dark:hover:ring-zinc-600';

/** Advisory only; the server enforces the real policy (8–128 characters). */
export function scorePassword(password: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!password) return { score: 0, label: '' };
  let points = 0;
  if (password.length >= 8) points++;
  if (password.length >= 12) points++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points++;
  if (/\d/.test(password)) points++;
  if (/[^A-Za-z0-9]/.test(password)) points++;
  if (password.length < 8) return { score: 1, label: 'Too short' };
  if (points <= 2) return { score: 1, label: 'Weak' };
  if (points === 3) return { score: 2, label: 'Fair' };
  if (points === 4) return { score: 3, label: 'Good' };
  return { score: 4, label: 'Strong' };
}

const STRENGTH_COLORS = ['bg-zinc-200 dark:bg-zinc-800', 'bg-red-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500'];

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, showStrength, value, appearance = 'auth', leadingIcon, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);
    const strength = showStrength ? scorePassword(String(value ?? '')) : null;

    return (
      <div className="space-y-2">
        <div className="relative">
          {leadingIcon && (
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 [&>svg]:h-4 [&>svg]:w-4" aria-hidden>
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            type={visible ? 'text' : 'password'}
            value={value}
            className={cn(appearance === 'console' ? consoleInputClass : authInputClass, 'pr-11', leadingIcon && 'pl-10', className)}
            {...props}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
            aria-label={visible ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {strength && strength.score > 0 && (
          <div className="flex items-center gap-3" aria-live="polite">
            <div className="grid flex-1 grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={cn('h-1.5 rounded-full transition-colors', i <= strength.score ? STRENGTH_COLORS[strength.score] : STRENGTH_COLORS[0])}
                />
              ))}
            </div>
            <span className="w-16 text-right text-xs font-medium text-zinc-500 dark:text-zinc-400">{strength.label}</span>
          </div>
        )}
      </div>
    );
  }
);
PasswordInput.displayName = 'PasswordInput';
