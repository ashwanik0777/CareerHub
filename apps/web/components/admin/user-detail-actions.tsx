'use client';

import * as React from 'react';
import { BadgeCheck, Ban, Check, Copy, KeyRound, LogOut, MoreHorizontal, RotateCcw, Trash2 } from 'lucide-react';
import { Menu, MenuItem, MenuSeparator } from '@/components/ui/menu';
import { ConfirmDialog, toast, useAdminRequest } from '@/components/admin/toaster';
import { btn, field } from '@/components/admin/ui';
import { SelectField } from '@/components/ui/select-field';

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  tier: string;
  isEmailVerified: boolean;
  suspended: boolean;
}

const ROLE_LABELS: Record<string, string> = { USER: 'User', MODERATOR: 'Moderator', ADMIN: 'Admin', SUPERADMIN: 'Super admin' };

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          toast('error', 'Could not access the clipboard.');
        }
      }}
      className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
      aria-label={label}
      title={label}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

/** Buttons in the user header: reset link + an actions menu with confirmations. */
export function UserHeaderActions({ user }: { user: ManagedUser }) {
  const { send, pending } = useAdminRequest();
  const url = `/api/admin/users/${user.id}`;
  const [dialog, setDialog] = React.useState<null | 'reset' | 'signout' | 'suspend' | 'delete'>(null);
  const [reason, setReason] = React.useState('');
  const [confirmEmail, setConfirmEmail] = React.useState('');
  const busy = pending !== null;
  const close = () => {
    setDialog(null);
    setReason('');
    setConfirmEmail('');
  };

  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn.secondary} disabled={busy || user.suspended} onClick={() => setDialog('reset')}>
        <KeyRound className="h-4 w-4" /> Reset password
      </button>
      {user.suspended ? (
        <button type="button" className={btn.primary} disabled={busy} onClick={() => send('reactivate', url, 'POST', { action: 'reactivate' })}>
          <RotateCcw className="h-4 w-4" /> Reactivate
        </button>
      ) : null}
      <Menu
        triggerLabel="More actions"
        triggerClassName={`${btn.secondary} w-9 px-0`}
        trigger={<MoreHorizontal className="h-4 w-4" />}
      >
        <MenuItem icon={LogOut} onSelect={() => setDialog('signout')}>
          Sign out everywhere
        </MenuItem>
        <MenuItem icon={BadgeCheck} onSelect={() => send('verify', url, 'POST', { action: 'set-verified', verified: !user.isEmailVerified })}>
          {user.isEmailVerified ? 'Mark email unverified' : 'Mark email verified'}
        </MenuItem>
        <MenuSeparator />
        {!user.suspended && (
          <MenuItem icon={Ban} danger onSelect={() => setDialog('suspend')}>
            Suspend account…
          </MenuItem>
        )}
        <MenuItem icon={Trash2} danger onSelect={() => setDialog('delete')}>
          Delete user…
        </MenuItem>
      </Menu>

      <ConfirmDialog
        open={dialog === 'reset'}
        onClose={close}
        title="Send a password reset link?"
        icon={<KeyRound className="h-5 w-5" />}
        confirmLabel="Send link"
        pending={busy}
        onConfirm={async () => {
          const { ok } = await send('reset', url, 'POST', { action: 'send-reset-link' });
          if (ok) close();
        }}
      >
        <p>
          <span className="font-medium text-zinc-900 dark:text-white">{user.email}</span> receives a single-use link, valid for 30 minutes.
          Their current password keeps working until they use it.
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'signout'}
        onClose={close}
        title={`Sign ${user.name} out everywhere?`}
        icon={<LogOut className="h-5 w-5" />}
        confirmLabel="Sign out"
        pending={busy}
        onConfirm={async () => {
          const { ok } = await send('signout', url, 'POST', { action: 'revoke-sessions' });
          if (ok) close();
        }}
      >
        <p>Every browser session and the extension will be signed out. They can sign in again.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'suspend'}
        onClose={close}
        title={`Suspend ${user.name}?`}
        confirmLabel="Suspend account"
        destructive
        pending={busy}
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

      <ConfirmDialog
        open={dialog === 'delete'}
        onClose={close}
        title={`Delete ${user.name} permanently?`}
        confirmLabel="Delete user"
        destructive
        pending={busy}
        confirmDisabled={confirmEmail.trim().toLowerCase() !== user.email}
        onConfirm={async () => {
          const { ok } = await send('delete', url, 'DELETE', { confirmEmail: confirmEmail.trim() }, { redirectTo: '/admin/users' });
          if (ok) close();
        }}
      >
        <p>The account, profile, resumes, sessions and API keys are removed. This cannot be undone; suspending is usually safer.</p>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Type <span className="font-mono text-red-600 dark:text-red-400">{user.email}</span> to confirm
          </span>
          <input data-autofocus value={confirmEmail} onChange={(e) => setConfirmEmail(e.target.value)} autoComplete="off" className={field} />
        </label>
      </ConfirmDialog>
    </div>
  );
}

/** Role, plan and display name, each saved on its own. */
export function UserManageCard({ user, roles }: { user: ManagedUser; roles: string[] }) {
  const { send, pending } = useAdminRequest();
  const url = `/api/admin/users/${user.id}`;
  const [role, setRole] = React.useState(user.role);
  const [tier, setTier] = React.useState(user.tier);
  const [name, setName] = React.useState(user.name);
  React.useEffect(() => {
    setRole(user.role);
    setTier(user.tier);
    setName(user.name);
  }, [user.role, user.tier, user.name]);
  const busy = pending !== null;

  const row = (label: string, control: React.ReactNode, dirty: boolean, onSave: () => void, key: string) => (
    <div className="space-y-1.5">
      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
      <div className="flex gap-2">
        {control}
        <button type="button" className={`${btn.secondary} flex-none`} disabled={busy || !dirty} onClick={onSave} aria-label={`Save ${label.toLowerCase()}`}>
          {pending === key ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-300 border-t-indigo-500" /> : 'Save'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {row(
        'Role',
        <SelectField aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)} disabled={busy}>
          {(roles.includes(user.role) ? roles : [user.role, ...roles]).map((r) => (
            <option key={r} value={r} disabled={!roles.includes(r)}>
              {ROLE_LABELS[r] ?? r}
            </option>
          ))}
        </SelectField>,
        role !== user.role,
        () => send('role', url, 'POST', { action: 'set-role', role }),
        'role'
      )}
      {row(
        'Plan',
        <SelectField aria-label="Plan" value={tier} onChange={(e) => setTier(e.target.value)} disabled={busy}>
          <option value="FREE">Free</option>
          <option value="PRO">Pro</option>
          <option value="ENTERPRISE">Enterprise</option>
        </SelectField>,
        tier !== user.tier,
        () => send('tier', url, 'POST', { action: 'set-plan', tier }),
        'tier'
      )}
      {row(
        'Display name',
        <input aria-label="Display name" className={field} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} disabled={busy} />,
        name.trim() !== user.name && name.trim().length >= 2,
        () => send('name', url, 'POST', { action: 'update-profile', name: name.trim() }),
        'name'
      )}
    </div>
  );
}
