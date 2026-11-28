'use client';

import * as React from 'react';
import { Bell, Megaphone, Send } from 'lucide-react';
import { cn } from '@platform/ui';
import { ConfirmDialog, useAdminRequest } from '@/components/admin/toaster';
import { btn, field } from '@/components/admin/ui';

const AUDIENCES = [
  { value: 'ALL', label: 'Everyone' },
  { value: 'USER', label: 'Users' },
  { value: 'MODERATOR', label: 'Moderators' },
  { value: 'ADMIN', label: 'Admins' },
  { value: 'SUPERADMIN', label: 'Super admins' },
];

export function AnnouncementForm({ audienceCounts }: { audienceCounts: Record<string, number> }) {
  const { send, pending } = useAdminRequest();
  const [title, setTitle] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [audience, setAudience] = React.useState('ALL');
  const [confirming, setConfirming] = React.useState(false);

  const count = audienceCounts[audience] ?? 0;
  const valid = title.trim().length >= 3 && message.trim().length >= 5;

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <form
        className="space-y-5 lg:col-span-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && count > 0) setConfirming(true);
        }}
      >
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">Audience</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {AUDIENCES.map((a) => {
              const on = a.value === audience;
              const n = audienceCounts[a.value] ?? 0;
              return (
                <button
                  key={a.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setAudience(a.value)}
                  className={cn(
                    'inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium ring-1 ring-inset transition-all',
                    on
                      ? 'bg-indigo-50 text-indigo-700 ring-indigo-300 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/40'
                      : 'bg-white text-zinc-600 ring-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800'
                  )}
                >
                  {a.label}
                  <span className={cn('rounded-md px-1.5 text-xs tabular-nums', on ? 'bg-white/80 dark:bg-indigo-500/20' : 'bg-zinc-100 dark:bg-zinc-800')}>
                    {n.toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Title</span>
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Scheduled maintenance on Sunday" />
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Message
            <span className="text-xs font-normal tabular-nums text-zinc-400">{message.length}/2000</span>
          </span>
          <textarea
            rows={6}
            className={`${field} h-auto resize-y py-2.5 leading-relaxed`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={2000}
            placeholder="The platform will be unavailable between 2:00 and 2:30 AM IST."
          />
        </label>

        <div className="flex items-center justify-end gap-3">
          <button type="submit" disabled={!valid || count === 0 || pending !== null} className={btn.primary}>
            <Send className="h-4 w-4" /> Send to {count.toLocaleString()} {count === 1 ? 'user' : 'users'}
          </button>
        </div>
      </form>

      <div className="lg:col-span-2">
        <p className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">Preview</p>
        <div className="rounded-xl bg-zinc-50 p-4 ring-1 ring-inset ring-zinc-200/80 dark:bg-zinc-950/40 dark:ring-zinc-800">
          <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-950/5 dark:bg-zinc-900 dark:ring-white/5">
            <div className="flex gap-3">
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <Bell className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">{title || 'Announcement title'}</p>
                  <span className="flex-none text-[11px] text-zinc-400">now</span>
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {message || 'Your message appears in each recipient’s dashboard notifications.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Send this announcement?"
        icon={<Megaphone className="h-5 w-5" />}
        confirmLabel={`Send to ${count.toLocaleString()}`}
        pending={pending !== null}
        onConfirm={async () => {
          const { ok } = await send('announce', '/api/admin/announcements', 'POST', { title, message, audience });
          if (ok) {
            setConfirming(false);
            setTitle('');
            setMessage('');
          }
        }}
      >
        <p>
          “<span className="font-medium text-zinc-900 dark:text-white">{title}</span>” goes to {count.toLocaleString()} active user
          {count === 1 ? '' : 's'}. It cannot be unsent.
        </p>
      </ConfirmDialog>
    </div>
  );
}
