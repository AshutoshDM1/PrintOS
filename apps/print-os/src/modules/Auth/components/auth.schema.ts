import { z } from 'zod';

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters')
  .max(80, 'Full name must be 80 characters or fewer');

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email address');

export const signInPasswordSchema = z.string().min(1, 'Password is required');

export const signUpPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be 128 characters or fewer');

export const DEFAULT_SIGNUP_AVATAR_URL =
  'https://aset-s3.elitecoder.tech/user_3IAXHlzxrYxIoh5F572W5czSE7h/12c90a7c-4250-4b4c-9b93-899a53048105/86e2e88a-b9fd-4dbf-8f76-008725eaae0e-face.webp';

export const signInSchema = z.object({
  email: emailSchema,
  password: signInPasswordSchema,
});

export const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: signUpPasswordSchema,
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
