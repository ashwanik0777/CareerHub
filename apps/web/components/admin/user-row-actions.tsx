'use client';

import * as React from 'react';
import { Ban, Copy, KeyRound, LogOut, MoreHorizontal, RotateCcw, UserRound } from 'lucide-react';
import { Menu, MenuItem, MenuLink, MenuSeparator } from '@/components/ui/menu';
import { ConfirmDialog, toast, useAdminRequest } from '@/components/admin/toaster';
import { field } from '@/components/admin/ui';

export interface RowUser {
  id: string;
  name: string;
  email: string;
  suspended: boolean;
}

/** "⋯" menu on each users-table row. */
export function UserRowActions({ user, manageable }: { user: RowUser; manageable: boolean }) {
  const { send, pending } = useAdminRequest();
  const [dialog, setDialog] = React.useState<null | 'suspend' | 'signout' | 'reset'>(null);
  const [reason, setReason] = React.useState('');
  const url = `/api/admin/users/${user.id}`;
  const close = () => {
    setDialog(null);
    setReason('');
  };

  return (
    <>
      <Menu
        triggerLabel={`Actions for ${user.name}`}
        triggerClassName="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 aria-expanded:bg-zinc-100 aria-expanded:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white dark:aria-expanded:bg-zinc-800 dark:aria-expanded:text-white"
        trigger={<MoreHorizontal className="h-4 w-4" />}
      >
        <MenuLink href={`/admin/users/${user.id}`} icon={UserRound}>
          View profile
        </MenuLink>
        <MenuItem
          icon={Copy}
          onSelect={async () => {
            try {
              await navigator.clipboard.writeText(user.email);
              toast('success', 'Email copied to clipboard.');
            } catch {
              toast('error', 'Could not access the clipboard.');
            }
          }}
        >
          Copy email
        </MenuItem>
        {manageable && (
          <>
            <MenuSeparator />
            <MenuItem icon={KeyRound} disabled={user.suspended} onSelect={() => setDialog('reset')}>
              Send reset link
            </MenuItem>
            <MenuItem icon={LogOut} onSelect={() => setDialog('signout')}>
              Sign out everywhere
            </MenuItem>
            <MenuSeparator />
            {user.suspended ? (
              <MenuItem icon={RotateCcw} onSelect={() => send('reactivate', url, 'POST', { action: 'reactivate' })}>
                Reactivate
              </MenuItem>
            ) : (
              <MenuItem icon={Ban} danger onSelect={() => setDialog('suspend')}>
                Suspend…
              </MenuItem>
            )}
          </>
        )}
      </Menu>

      <ConfirmDialog
        open={dialog === 'reset'}
        onClose={close}
        title={`Send a reset link to ${user.name}?`}
        icon={<KeyRound className="h-5 w-5" />}
        confirmLabel="Send link"
        pending={pending !== null}
        onConfirm={async () => {
          const { ok } = await send('reset', url, 'POST', { action: 'send-reset-link' });
          if (ok) close();
        }}
      >
        <p>
          A single-use link valid for 30 minutes goes to <span className="font-medium text-zinc-900 dark:text-white">{user.email}</span>.
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'signout'}
        onClose={close}
        title={`Sign ${user.name} out everywhere?`}
        icon={<LogOut className="h-5 w-5" />}
        confirmLabel="Sign out"
        pending={pending !== null}
        onConfirm={async () => {
          const { ok } = await send('signout', url, 'POST', { action: 'revoke-sessions' });
          if (ok) close();
        }}
      >
        <p>Every browser and the extension will be signed out. They can sign in again.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'suspend'}
        onClose={close}
        title={`Suspend ${user.name}?`}
        confirmLabel="Suspend"
        destructive
        pending={pending !== null}
        confirmDisabled={reason.trim().length < 3}
        onConfirm={async () => {
          const { ok } = await send('suspend', url, 'POST', { action: 'suspend', reason: reason.trim() });
          if (ok) close();
        }}
      >
        <p>They are signed out immediately and cannot sign in or use API keys until reactivated. No data is deleted.</p>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200">Reason</span>
          <textarea
            data-autofocus
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Visible to other admins"
            className={`${field} h-auto py-2`}
          />
        </label>
      </ConfirmDialog>
    </>
  );
}
