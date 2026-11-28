import { z } from 'zod';
import { emailField, passwordField } from './common';

export const loginSchema = z.object({
  email: emailField,
  // Login only checks shape; the real policy is enforced at registration.
  password: z.string().min(1, 'Password is required').max(128),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name must be 100 characters or less'),
  email: emailField,
  password: passwordField(),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    // base64url of 32 random bytes = 43 chars; bounded so junk is rejected early.
    token: z.string().trim().min(20, 'Invalid reset link').max(200, 'Invalid reset link'),
    password: passwordField('New password'),
    confirmPassword: z.string().min(1, 'Please confirm your new password').max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
