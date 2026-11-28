/** Shared Tailwind classes for the auth forms (login, register, forgot, reset). */

export const authInputClass =
  'flex h-11 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 shadow-sm transition-colors placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-white dark:placeholder:text-zinc-500';

export const authButtonClass =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-400';

export const authSecondaryButtonClass =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-900 shadow-sm transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800';

export const authLabelClass = 'text-sm font-medium text-zinc-800 dark:text-zinc-200';

export const authLinkClass =
  'font-semibold text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400';
