import { oc } from '@orpc/contract';
import * as z from 'zod';

export const userRoleSchema = z.enum(['customer', 'member', 'admin']);

export const workspaceUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
  role: userRoleSchema,
  createdAt: z.string(),
});

export const listUsersOutputSchema = z.object({
  items: z.array(workspaceUserSchema),
});

export const updateUserRoleInputSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required'),
  role: userRoleSchema,
});

export type UserRole = z.infer<typeof userRoleSchema>;
export type WorkspaceUserDTO = z.infer<typeof workspaceUserSchema>;

export const usersContract = {
  list: oc.input(z.void()).output(listUsersOutputSchema),
  updateRole: oc.input(updateUserRoleInputSchema).output(workspaceUserSchema),
};
