import { z } from 'zod';
import { emailField, passwordField } from './common';

export const ROLE_VALUES = ['USER', 'MODERATOR', 'ADMIN', 'SUPERADMIN'] as const;
export const PLAN_VALUES = ['FREE', 'PRO', 'ENTERPRISE'] as const;

/* Query-string parsing: take the first value, treat '' as missing, and fall
 * back to a default instead of failing, so a hand-edited URL never 500s. */
const firstValue = (v: unknown) => (Array.isArray(v) ? v[0] : v === '' ? undefined : v);

const optEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .preprocess(firstValue, z.enum(values as unknown as [T[number], ...T[number][]]).optional())
    .catch(undefined);

const text = (max: number) =>
  z
    .preprocess(firstValue, z.string().trim().max(max).optional())
    .catch(undefined)
    .transform((v) => v ?? '');

const pageNumber = z
  .preprocess(firstValue, z.coerce.number().int().min(1).max(100_000).optional())
  .catch(undefined)
  .transform((v) => v ?? 1);

const isoDate = z
  .preprocess(firstValue, z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional())
  .catch(undefined)
  .transform((v) => v ?? '');

export const adminUserListQuerySchema = z.object({
  q: text(200),
  role: optEnum(ROLE_VALUES),
  status: optEnum(['active', 'suspended'] as const),
  verified: optEnum(['yes', 'no'] as const),
  sort: optEnum(['newest', 'oldest', 'name', 'last-login'] as const).transform((v) => v ?? 'newest'),
  page: pageNumber,
});
export type AdminUserListQuery = z.infer<typeof adminUserListQuerySchema>;

export const adminAuditQuerySchema = z.object({
  q: text(200),
  action: z
    .preprocess(firstValue, z.string().trim().max(64).regex(/^[A-Z0-9_]+$/).optional())
    .catch(undefined)
    .transform((v) => v ?? ''),
  from: isoDate,
  to: isoDate,
  page: pageNumber,
});
export type AdminAuditQuery = z.infer<typeof adminAuditQuerySchema>;

const reason = z.string().trim().max(500, 'Reason must be 500 characters or less');

/** One endpoint, one action per request: each is authorised and audited separately. */
export const adminUserActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('set-role'), role: z.enum(ROLE_VALUES) }),
  z.object({ action: z.literal('set-plan'), tier: z.enum(PLAN_VALUES) }),
  z.object({ action: z.literal('set-verified'), verified: z.boolean() }),
  z.object({ action: z.literal('suspend'), reason: reason.min(3, 'Please give a short reason (shown to other admins)') }),
  z.object({ action: z.literal('reactivate') }),
  z.object({ action: z.literal('revoke-sessions') }),
  z.object({ action: z.literal('send-reset-link') }),
  z.object({
    action: z.literal('update-profile'),
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  }),
]);
export type AdminUserAction = z.infer<typeof adminUserActionSchema>;

export const adminDeleteUserSchema = z.object({
  /** The admin re-types the target's email to confirm. */
  confirmEmail: emailField,
});

export const adminCreateUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name must be 100 characters or less'),
  email: emailField,
  role: z.enum(ROLE_VALUES).default('USER'),
  tier: z.enum(PLAN_VALUES).default('FREE'),
  password: passwordField('Temporary password'),
  markVerified: z.boolean().default(false),
  sendResetLink: z.boolean().default(false),
});
export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;

export const adminAnnouncementSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120, 'Title must be 120 characters or less'),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(2000, 'Message must be 2000 characters or less'),
  audience: z.enum(['ALL', ...ROLE_VALUES]).default('ALL'),
});
export type AdminAnnouncementInput = z.infer<typeof adminAnnouncementSchema>;
