'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { cn } from '@platform/ui';
import { Modal } from '@/components/ui/modal';
import { btn } from '@/components/admin/ui';

type ToastKind = 'success' | 'error';
interface ToastItem {
  id: number;
  kind: ToastKind;
  text: string;
}

const listeners = new Set<(t: ToastItem) => void>();
let nextId = 1;

/** Shows a transient notification (rendered by <Toaster/> in the admin layout). */
export function toast(kind: ToastKind, text: string) {
  const item = { id: nextId++, kind, text };
  listeners.forEach((l) => l(item));
}

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  React.useEffect(() => {
    const onToast = (t: ToastItem) => {
      setItems((s) => [...s.slice(-2), t]);
      setTimeout(() => setItems((s) => s.filter((x) => x.id !== t.id)), t.kind === 'error' ? 7000 : 4000);
    };
    listeners.add(onToast);
    return () => {
      listeners.delete(onToast);
    };
  }, []);

  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          role={t.kind === 'error' ? 'alert' : 'status'}
          className="pointer-events-auto flex animate-slide-up items-start gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 pr-3 text-sm shadow-xl shadow-zinc-950/10 motion-reduce:animate-none dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40"
        >
          {t.kind === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-500" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 flex-none text-red-500" />
          )}
          <p className="flex-1 leading-5 text-zinc-700 dark:text-zinc-200">{t.text}</p>
          <button
            type="button"
            onClick={() => setItems((s) => s.filter((x) => x.id !== t.id))}
            className="rounded-md p-0.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

/** Calls an admin API, reports the result as a toast and refreshes server data. */
export function useAdminRequest() {
  const router = useRouter();
  const [pending, setPending] = React.useState<string | null>(null);

  const send = React.useCallback(
    async (
      key: string,
      url: string,
      method: 'POST' | 'DELETE',
      body?: unknown,
      opts?: { redirectTo?: string; silent?: boolean }
    ): Promise<{ ok: boolean; data: Record<string, unknown> }> => {
      setPending(key);
      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        if (!res.ok) {
          const details = data.details ? Object.values(data.details as Record<string, string[]>).flat().join(', ') : '';
          toast('error', details || (data.error as string) || `Request failed (${res.status})`);
          return { ok: false, data };
        }
        if (!opts?.silent) toast('success', (data.message as string) || 'Done.');
        if (opts?.redirectTo) router.push(opts.redirectTo);
        router.refresh();
        return { ok: true, data };
      } catch {
        toast('error', 'Network error. Please try again.');
        return { ok: false, data: {} };
      } finally {
        setPending(null);
      }
    },
    [router]
  );

  return { send, pending };
}

/** Confirmation dialog with an optional body (inputs, explanations). */
export function ConfirmDialog({
  open,
  onClose,
  title,
  children,
  confirmLabel,
  onConfirm,
  destructive,
  pending,
  confirmDisabled,
  icon,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  destructive?: boolean;
  pending?: boolean;
  confirmDisabled?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      tone={destructive ? 'danger' : 'default'}
      icon={icon ?? (destructive ? <AlertTriangle className="h-5 w-5" /> : undefined)}
      footer={
        <>
          <button type="button" onClick={onClose} className={btn.secondary}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={pending || confirmDisabled} className={destructive ? btn.danger : btn.primary}>
            {pending && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      {children}
    </Modal>
  );
}

/** Small table-row button that DELETEs a resource after confirmation. */
export function RevokeButton({
  url,
  label = 'Revoke',
  title,
  description,
}: {
  url: string;
  label?: string;
  title: string;
  description: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const { send, pending } = useAdminRequest();
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-zinc-500 ring-1 ring-inset ring-transparent transition-all',
          'hover:bg-red-50 hover:text-red-600 hover:ring-red-200 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400 dark:hover:ring-red-500/30'
        )}
        data-revoke-url={url}
      >
        {label}
      </button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        confirmLabel={label}
        destructive
        pending={pending !== null}
        onConfirm={async () => {
          const { ok } = await send('revoke', url, 'DELETE');
          if (ok) setOpen(false);
        }}
      >
        <p>{description}</p>
      </ConfirmDialog>
    </>
  );
}
