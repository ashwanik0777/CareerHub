'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { CornerDownLeft, Search, UserRound, type LucideIcon } from 'lucide-react';
import { cn } from '@platform/ui';
import { ADMIN_PAGES } from '@/components/admin/nav-config';

interface UserHit {
  id: string;
  name: string;
  email: string;
  role: string;
  suspended: boolean;
}

type Item =
  | { kind: 'page'; key: string; label: string; href: string; icon: LucideIcon }
  | { kind: 'user'; key: string; label: string; href: string; user: UserHit };

const OPEN_EVENT = 'admin:open-command-palette';

/** Opens the palette from anywhere (e.g. the top-bar search button). */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState('');
  const [users, setUsers] = React.useState<UserHit[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  // ⌘K / Ctrl+K and "/" open it; the custom event lets buttons open it too.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName ?? '') || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  React.useEffect(() => {
    if (open) {
      setQ('');
      setUsers([]);
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
      const overflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = overflow;
      };
    }
    return undefined;
  }, [open]);

  // Debounced user search; stale responses are ignored.
  React.useEffect(() => {
    if (!open) return;
    const term = q.trim();
    if (term.length < 2) {
      setUsers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const data = await res.json();
        setUsers(Array.isArray(data.users) ? data.users : []);
      } catch {
        // aborted or offline: keep previous results
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, open]);

  const term = q.trim().toLowerCase();
  const pages: Item[] = ADMIN_PAGES
    .filter((p) => !term || p.label.toLowerCase().includes(term))
    .map((p) => ({ kind: 'page' as const, key: `p:${p.href}`, label: p.label, href: p.href, icon: p.icon }));
  const people: Item[] = users.map((u) => ({ kind: 'user' as const, key: `u:${u.id}`, label: u.name, href: `/admin/users/${u.id}`, user: u }));
  const items = [...people, ...pages];

  React.useEffect(() => setActive(0), [q, users.length]);
  React.useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (item: Item | undefined) => {
    if (!item) return;
    setOpen(false);
    router.push(item.href);
  };

  if (!open || typeof document === 'undefined') return null;

  let index = -1;
  const row = (item: Item) => {
    index += 1;
    const i = index;
    const on = i === active;
    return (
      <button
        key={item.key}
        type="button"
        role="option"
        aria-selected={on}
        data-index={i}
        onMouseMove={() => setActive(i)}
        onClick={() => go(item)}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors',
          on ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white' : 'text-zinc-700 dark:text-zinc-300'
        )}
      >
        {item.kind === 'page' ? (
          <item.icon className="h-4 w-4 flex-none text-zinc-400" />
        ) : (
          <UserRound className="h-4 w-4 flex-none text-zinc-400" />
        )}
        <span className="min-w-0 flex-1 truncate">
          {item.label}
          {item.kind === 'user' && <span className="ml-2 text-zinc-400 dark:text-zinc-500">{item.user.email}</span>}
        </span>
        {item.kind === 'user' && item.user.suspended && <span className="text-xs font-medium text-red-500">Suspended</span>}
        {on && <CornerDownLeft className="h-3.5 w-3.5 flex-none text-zinc-400" />}
      </button>
    );
  };

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 animate-fade-in bg-zinc-950/40 backdrop-blur-[2px] dark:bg-black/60" onClick={() => setOpen(false)} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="relative w-full max-w-xl animate-pop-in overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-950/20 motion-reduce:animate-none dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center gap-3 border-b border-zinc-100 px-4 dark:border-zinc-800">
          <Search className="h-4 w-4 flex-none text-zinc-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(items.length - 1, a + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                go(items[active]);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setOpen(false);
              }
            }}
            placeholder="Search users or jump to a page…"
            aria-label="Search users or pages"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-list"
            className="h-14 flex-1 bg-transparent text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white"
          />
          {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-indigo-500 dark:border-zinc-700" />}
          <kbd className="hidden rounded-md border border-zinc-200 px-1.5 py-0.5 font-sans text-[11px] text-zinc-400 dark:border-zinc-700 sm:block">Esc</kbd>
        </div>

        <div ref={listRef} id="command-palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {people.length > 0 && (
            <>
              <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Users</p>
              {people.map(row)}
            </>
          )}
          {pages.length > 0 && (
            <>
              <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Pages</p>
              {pages.map(row)}
            </>
          )}
          {items.length === 0 && !loading && (
            <p className="px-3 py-10 text-center text-sm text-zinc-500">No matches for “{q.trim()}”</p>
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-zinc-100 px-4 py-2.5 text-[11px] text-zinc-400 dark:border-zinc-800">
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border border-zinc-200 px-1 font-sans dark:border-zinc-700">↑</kbd>
            <kbd className="rounded border border-zinc-200 px-1 font-sans dark:border-zinc-700">↓</kbd> navigate
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border border-zinc-200 px-1 font-sans dark:border-zinc-700">↵</kbd> open
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
