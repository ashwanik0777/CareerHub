'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, ChevronsUpDown, LogOut, Menu as MenuIcon, Moon, Search, Sun, UserRound, X, Home } from 'lucide-react';
import { cn } from '@platform/ui';
import { BrandLink } from '@/components/brand';
import { useTheme } from '@/components/theme-toggle';
import { Menu, MenuHeader, MenuItem, MenuLink, MenuSeparator } from '@/components/ui/menu';
import { ADMIN_NAV, SEGMENT_LABELS } from '@/components/admin/nav-config';
import { openCommandPalette } from '@/components/admin/command-palette';
import { ROLE_TEXT, avatarTone, initials } from '@/components/admin/ui';

export interface ShellActor {
  id: string;
  name: string;
  email: string;
  role: string;
}

export type ShellCounts = { users: number };

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function Avatar({ actor, className }: { actor: ShellActor; className?: string }) {
  return (
    <span className={cn('inline-flex flex-none items-center justify-center rounded-full font-semibold', avatarTone(actor.id), className)} aria-hidden>
      {initials(actor.name)}
    </span>
  );
}

/* ------------------------------------------------------------------ */

export function SidebarNav({ counts, onNavigate }: { counts: ShellCounts; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-0.5" aria-label="Admin">
      {ADMIN_NAV.map((group, gi) => (
        <div key={gi} className={gi > 0 ? 'pt-5' : ''}>
          {group.label && (
            <p className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">{group.label}</p>
          )}
          <div className="space-y-0.5">
            {group.items.map(({ href, label, icon: Icon, exact, countKey }) => {
              const on = isActive(pathname, href, exact);
              const count = countKey ? counts[countKey] : undefined;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={on ? 'page' : undefined}
                  className={cn(
                    'group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-medium outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                    on
                      ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-950/[0.06] dark:bg-zinc-800/80 dark:text-white dark:shadow-none dark:ring-white/[0.06]'
                      : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-[17px] w-[17px] flex-none transition-colors',
                      on ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-300'
                    )}
                  />
                  <span className="flex-1 truncate">{label}</span>
                  {count !== undefined && (
                    <span
                      className={cn(
                        'rounded-md px-1.5 py-px text-[11px] font-medium tabular-nums',
                        on ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' : 'bg-zinc-200/70 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                      )}
                    >
                      {count.toLocaleString()}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */

export function AccountMenu({
  actor,
  accountHref = '/admin/account',
  secondLine = 'role',
  compact,
}: {
  actor: ShellActor;
  /** Where "My account" goes (admin console vs user settings). */
  accountHref?: string;
  /** What the small line under the name shows. */
  secondLine?: 'role' | 'email';
  /** Avatar-only trigger for mobile headers. */
  compact?: boolean;
}) {
  const [theme, setTheme] = useTheme();
  const formRef = React.useRef<HTMLFormElement>(null);
  return (
    <>
      <form ref={formRef} action="/api/auth/logout" method="POST" className="hidden" />
      <Menu
        side={compact ? 'bottom' : 'top'}
        align={compact ? 'end' : 'start'}
        matchTriggerWidth={!compact}
        triggerLabel="Account menu"
        triggerClassName={
          compact
            ? 'inline-flex rounded-full outline-none ring-offset-2 transition focus-visible:ring-2 focus-visible:ring-indigo-500/50 dark:ring-offset-zinc-950'
            : 'group flex w-full items-center gap-2.5 rounded-xl p-2 text-left outline-none transition-colors hover:bg-zinc-200/60 focus-visible:ring-2 focus-visible:ring-indigo-500/40 aria-expanded:bg-zinc-200/60 dark:hover:bg-white/[0.05] dark:aria-expanded:bg-white/[0.05]'
        }
        menuClassName={compact ? 'w-64' : undefined}
        trigger={
          compact ? (
            <Avatar actor={actor} className="h-8 w-8 text-xs" />
          ) : (
          <>
            <Avatar actor={actor} className="h-8 w-8 text-xs" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-medium text-zinc-900 dark:text-zinc-100">{actor.name}</span>
              <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">
                {secondLine === 'email' ? actor.email : ROLE_TEXT[actor.role] ?? actor.role}
              </span>
            </span>
            <ChevronsUpDown className="h-4 w-4 flex-none text-zinc-400 transition-colors group-hover:text-zinc-600 dark:group-hover:text-zinc-300" />
          </>
          )
        }
      >
        <MenuHeader>
          <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">{actor.name}</p>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{actor.email}</p>
        </MenuHeader>
        <MenuSeparator />
        <MenuLink href={accountHref} icon={UserRound}>
          {accountHref.startsWith('/admin') ? 'My account' : 'Account settings'}
        </MenuLink>
        <MenuLink href="/" icon={Home}>
          Visit site
        </MenuLink>
        <MenuSeparator />
        <MenuItem icon={Sun} checked={theme === 'light'} onSelect={() => setTheme('light')}>
          Light theme
        </MenuItem>
        <MenuItem icon={Moon} checked={theme === 'dark'} onSelect={() => setTheme('dark')}>
          Dark theme
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={LogOut} danger onSelect={() => formRef.current?.requestSubmit()}>
          Sign out
        </MenuItem>
      </Menu>
    </>
  );
}

/* ------------------------------------------------------------------ */

export function SidebarContent({ actor, counts, onNavigate }: { actor: ShellActor; counts: ShellCounts; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center px-2.5">
        <BrandLink href="/admin" tag="Admin" />
      </div>
      <div className="mt-3 flex-1 overflow-y-auto px-0.5 pb-4">
        <SidebarNav counts={counts} onNavigate={onNavigate} />
      </div>
      <div className="border-t border-zinc-200/80 pt-2 dark:border-zinc-800">
        <AccountMenu actor={actor} />
      </div>
    </div>
  );
}

export function MobileNav({ actor, counts }: { actor: ShellActor; counts: ShellCounts }) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  React.useEffect(() => setOpen(false), [pathname]);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="-ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 lg:hidden"
        aria-label="Open navigation"
      >
        <MenuIcon className="h-5 w-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 animate-fade-in bg-zinc-950/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-slide-in-left bg-zinc-50 px-3 py-2 shadow-2xl motion-reduce:animate-none dark:bg-zinc-950">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent actor={actor} counts={counts} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

export function Breadcrumbs() {
  const pathname = usePathname();
  const parts = pathname.split('/').filter(Boolean).slice(1); // drop "admin"
  const crumbs = parts.length
    ? parts.map((seg, i) => ({
        label: SEGMENT_LABELS[seg] ?? (parts[i - 1] === 'users' ? 'User profile' : seg),
        href: `/admin/${parts.slice(0, i + 1).join('/')}`,
      }))
    : [{ label: 'Overview', href: '/admin' }];
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
      {crumbs.map((c, i) => {
        const last = i === crumbs.length - 1;
        return (
          <React.Fragment key={c.href}>
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 flex-none text-zinc-300 dark:text-zinc-600" />}
            {last ? (
              <span className="truncate font-medium text-zinc-900 dark:text-zinc-100" aria-current="page">
                {c.label}
              </span>
            ) : (
              <Link href={c.href} className="truncate text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                {c.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function SearchButton() {
  const [mac, setMac] = React.useState(true);
  React.useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), []);
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      className="group inline-flex h-9 items-center gap-2 rounded-lg bg-zinc-100/80 px-2.5 text-sm text-zinc-500 ring-1 ring-inset ring-zinc-200/80 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-400 dark:ring-zinc-700/60 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 sm:w-64"
      aria-label="Search users and pages"
    >
      <Search className="h-4 w-4 flex-none" />
      <span className="hidden flex-1 text-left sm:block">Search…</span>
      <kbd className="hidden rounded-md bg-white px-1.5 py-0.5 font-sans text-[11px] font-medium text-zinc-400 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-500 dark:ring-zinc-700 sm:block">
        {mac ? '⌘K' : 'Ctrl K'}
      </kbd>
    </button>
  );
}
