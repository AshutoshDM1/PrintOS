import { z } from 'zod';
import { nameSchema, signUpPasswordSchema } from '@/shared';

export const profileUpdateSchema = z.object({
  name: nameSchema,
  image: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^https?:\/\/.+|^\/.+/.test(value),
      'Enter a valid image URL (https://...) or path (/...)',
    ),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: signUpPasswordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
