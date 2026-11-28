import * as React from 'react';

/** Title block for the auth pages: a heading only (plus an optional status icon). */
export function AuthHeader({ title, icon }: { title: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-8">
      {icon && <div className="mb-5">{icon}</div>}
      <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-[1.75rem]">{title}</h2>
    </div>
  );
}

/** Rounded status icon (success / warning) used above a title. */
export function AuthStatusIcon({ tone, children }: { tone: 'success' | 'warning'; children: React.ReactNode }) {
  return (
    <span
      className={
        tone === 'success'
          ? 'inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-400/20'
          : 'inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-400/20'
      }
    >
      {children}
    </span>
  );
}

/** Text input with a leading icon, matching the auth field style. */
export const AuthInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { icon: React.ReactNode }
>(({ icon, className, ...props }, ref) => (
  <div className="relative">
    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 [&>svg]:h-4 [&>svg]:w-4" aria-hidden>
      {icon}
    </span>
    <input
      ref={ref}
      className={`flex h-11 w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-3.5 text-sm text-zinc-900 shadow-sm transition-colors placeholder:text-zinc-400 hover:border-zinc-300 focus-visible:border-indigo-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500 dark:hover:border-zinc-700 ${className ?? ''}`}
      {...props}
    />
  </div>
));
AuthInput.displayName = 'AuthInput';

export function AuthError({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-700 ring-1 ring-inset ring-red-600/15 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/20">
      <svg viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-4 w-4 flex-none" aria-hidden>
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
      <span>{children}</span>
    </div>
  );
}
