'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { cn } from '@platform/ui';

/**
 * Accessible dropdown menu.
 * - Renders in a portal with fixed positioning, so it is never clipped by
 *   scrolling tables or cards, and flips above the trigger when needed.
 * - Keyboard: Enter/Space/ArrowDown open, arrows move, Home/End jump,
 *   Escape closes and returns focus to the trigger, Tab closes.
 */

/** Off-screen measuring state: fixed + top/left 0 so the menu gets its natural width before it is placed. */
const HIDDEN: React.CSSProperties = { position: 'fixed', top: 0, left: 0, visibility: 'hidden' };

interface MenuContextValue {
  close: () => void;
}
const MenuContext = React.createContext<MenuContextValue>({ close: () => {} });

export function Menu({
  trigger,
  triggerClassName,
  triggerLabel,
  children,
  align = 'end',
  side = 'bottom',
  menuClassName,
  matchTriggerWidth,
}: {
  trigger: React.ReactNode;
  triggerClassName?: string;
  /** aria-label for icon-only triggers. */
  triggerLabel?: string;
  children: React.ReactNode;
  align?: 'start' | 'end';
  side?: 'bottom' | 'top';
  menuClassName?: string;
  matchTriggerWidth?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [pos, setPos] = React.useState<React.CSSProperties>(HIDDEN);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const openedWith = React.useRef<'keyboard' | 'pointer'>('pointer');
  const id = React.useId();

  const close = React.useCallback((focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }, []);

  const items = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);

  // Position after the menu has rendered (we need its size to flip/clamp).
  React.useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const t = triggerRef.current?.getBoundingClientRect();
      const m = menuRef.current;
      if (!t || !m) return;
      const mh = m.offsetHeight;
      const mw = matchTriggerWidth ? t.width : m.offsetWidth;
      const gap = 6;
      const spaceBelow = window.innerHeight - t.bottom;
      const goUp = side === 'top' ? t.top > mh + gap || spaceBelow < mh + gap : spaceBelow < mh + gap && t.top > mh + gap;
      const top = goUp ? t.top - mh - gap : t.bottom + gap;
      let left = align === 'end' ? t.right - mw : t.left;
      left = Math.max(8, Math.min(left, window.innerWidth - mw - 8));
      setPos({ position: 'fixed', top, left, width: matchTriggerWidth ? t.width : undefined, visibility: 'visible' });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, align, side, matchTriggerWidth]);

  // Move focus in once the menu is actually visible (hidden elements cannot take focus).
  // Keyboard opens focus the first item; pointer opens focus the menu itself so
  // arrow keys still work without highlighting an item the user did not choose.
  const visible = pos.visibility === 'visible';
  React.useEffect(() => {
    if (!open || !visible) return;
    if (openedWith.current === 'keyboard') items()[0]?.focus();
    else menuRef.current?.focus();
  }, [open, visible]);

  // Close on outside pointer down.
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) close(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, close]);

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const list = items();
    const idx = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      list[(idx + 1) % list.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      list[(idx - 1 + list.length) % list.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      list[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      list[list.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={triggerLabel}
        className={triggerClassName}
        onClick={(e) => {
          // detail === 0: activated with Enter/Space rather than a pointer.
          openedWith.current = e.detail === 0 ? 'keyboard' : 'pointer';
          setPos(HIDDEN);
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) {
            e.preventDefault();
            openedWith.current = 'keyboard';
            setPos(HIDDEN);
            setOpen(true);
          }
        }}
      >
        {trigger}
      </button>
      {open &&
        createPortal(
          <MenuContext.Provider value={{ close: () => close() }}>
            <div
              ref={menuRef}
              id={id}
              role="menu"
              tabIndex={-1}
              onKeyDown={onMenuKeyDown}
              style={pos}
              className={cn(
                'z-[70] min-w-[12rem] overflow-hidden rounded-xl border border-zinc-200 bg-white p-1 text-sm shadow-lg shadow-zinc-950/5 outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40',
                'animate-pop-in motion-reduce:animate-none',
                menuClassName
              )}
            >
              {children}
            </div>
          </MenuContext.Provider>,
          document.body
        )}
    </>
  );
}

const itemClass =
  'flex w-full cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-zinc-700 outline-none transition-colors hover:bg-zinc-100 focus:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800';

export function MenuItem({
  onSelect,
  icon: Icon,
  children,
  danger,
  disabled,
  checked,
  shortcut,
}: {
  onSelect?: () => void;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  /** Renders a check mark (for single-select filter menus). */
  checked?: boolean;
  shortcut?: string;
}) {
  const { close } = React.useContext(MenuContext);
  return (
    <button
      type="button"
      role="menuitem"
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      onClick={() => {
        if (disabled) return;
        close();
        onSelect?.();
      }}
      className={cn(
        itemClass,
        danger && 'text-red-600 hover:bg-red-50 focus:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10 dark:focus:bg-red-500/10',
        disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent'
      )}
    >
      {Icon && <Icon className={cn('h-4 w-4 flex-none', danger ? '' : 'text-zinc-400 dark:text-zinc-500')} />}
      <span className="flex-1 truncate">{children}</span>
      {shortcut && <span className="text-xs text-zinc-400">{shortcut}</span>}
      {checked !== undefined && (
        <Check className={cn('h-4 w-4 flex-none text-indigo-600 dark:text-indigo-400', !checked && 'invisible')} />
      )}
    </button>
  );
}

export function MenuLink({
  href,
  icon: Icon,
  children,
}: {
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  const { close } = React.useContext(MenuContext);
  return (
    <Link href={href} role="menuitem" tabIndex={-1} onClick={() => close()} className={itemClass}>
      {Icon && <Icon className="h-4 w-4 flex-none text-zinc-400 dark:text-zinc-500" />}
      <span className="flex-1 truncate">{children}</span>
    </Link>
  );
}

export function MenuSeparator() {
  return <div role="separator" className="-mx-1 my-1 h-px bg-zinc-100 dark:bg-zinc-800" />;
}

export function MenuLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
      {children}
    </div>
  );
}

/** Non-interactive block inside a menu (e.g. the signed-in user header). */
export function MenuHeader({ children }: { children: React.ReactNode }) {
  return <div className="px-2.5 py-2">{children}</div>;
}
