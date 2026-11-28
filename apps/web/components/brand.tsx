import Link from 'next/link';
import { BRANDING } from '@platform/utils';
import { cx } from '@/lib/cx';

/**
 * The CareerHub mark: a solid indigo tile with an open "C" around a hub dot.
 * Flat colours only (no gradients) so it stays crisp at 16px and in print.
 */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cx('flex-none', className)} aria-hidden focusable="false">
      <rect width="32" height="32" rx="8" className="fill-indigo-600 dark:fill-indigo-500" />
      <path
        d="M20.6 11.4A6.5 6.5 0 1 0 20.6 20.6"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="2.25" fill="#fff" />
    </svg>
  );
}

/** Kept for existing imports. */
export const BrandMark = LogoMark;

export function BrandLink({
  href = '/',
  tag,
  className,
  inverted,
}: {
  href?: string;
  /** Small label next to the name, e.g. "Admin". */
  tag?: string;
  className?: string;
  /** White text for dark backgrounds regardless of theme. */
  inverted?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cx(
        'flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50',
        className
      )}
    >
      <LogoMark className="h-8 w-8" />
      <span
        className={cx(
          'text-[15px] font-semibold tracking-tight',
          inverted ? 'text-white' : 'text-zinc-900 dark:text-white'
        )}
      >
        {BRANDING.name}
      </span>
      {tag && (
        <span
          className={cx(
            'rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
            inverted
              ? 'bg-white/10 text-zinc-300'
              : 'bg-zinc-200/70 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
          )}
        >
          {tag}
        </span>
      )}
    </Link>
  );
}
