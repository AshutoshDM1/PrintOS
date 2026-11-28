import {
  listUsersOutputSchema,
  updateUserRoleInputSchema,
  type WorkspaceUserDTO,
  workspaceUserSchema,
} from '@opnixlabs/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { user } from '../../db/schema.js';
import { adminBase } from '../../orpc.js';

function serializeUser(row: typeof user.$inferSelect): WorkspaceUserDTO {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    image: row.image ?? null,
    role: row.role === 'admin' ? 'admin' : 'member',
    createdAt: row.createdAt.toISOString(),
  };
}

const list = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/users',
      tags: ['Users'],
      summary: 'List workspace users',
      description: 'List all users and their roles in the Opnix workspace. Admin only.',
    }),
  )
  .input(z.void())
  .output(listUsersOutputSchema)
  .handler(async ({ context }) => {
    const rows = await context.db.select().from(user).orderBy(asc(user.createdAt));
    return { items: rows.map(serializeUser) };
  });

const updateRole = adminBase
  .meta(
    openapi({
      method: 'PATCH',
      path: '/users/{userId}/role',
      tags: ['Users'],
      summary: 'Update user role',
      description: 'Promote or demote a user between member and admin. Admin only.',
    }),
  )
  .input(updateUserRoleInputSchema)
  .output(workspaceUserSchema)
  .handler(async ({ context, input }) => {
    if (input.userId === context.user.id && input.role !== 'admin') {
      const admins = await context.db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.role, 'admin'));
      if (admins.length <= 1) {
        throw new ORPCError('BAD_REQUEST', {
          message: 'Cannot demote the last remaining admin.',
        });
      }
    }

    const [updated] = await context.db
      .update(user)
      .set({ role: input.role })
      .where(eq(user.id, input.userId))
      .returning();

    if (!updated) {
      throw new ORPCError('NOT_FOUND', { message: 'User not found.' });
    }

    return serializeUser(updated);
  });

export const users = {
  list,
  updateRole,
};
