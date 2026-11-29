import {
  listUsersOutputSchema,
  updateUserRoleInputSchema,
  type WorkspaceUserDTO,
  workspaceUserSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import type { User } from '@supabase/supabase-js';
import { z } from 'zod';
import { supabaseAdmin } from '../../lib/supabase.js';
import { adminBase } from '../../orpc.js';

function serializeSupabaseUser(u: User): WorkspaceUserDTO {
  const meta = u.user_metadata ?? {};
  return {
    id: u.id,
    name: (meta.full_name as string) || (meta.name as string) || u.email || 'User',
    email: u.email ?? '',
    image: (meta.avatar_url as string) || null,
    role: u.app_metadata?.role === 'admin' ? 'admin' : 'member',
    createdAt: u.created_at,
  };
}

const list = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/users',
      tags: ['Users'],
      summary: 'List workspace users',
      description: 'List all users and their roles from Supabase Auth. Admin only.',
    }),
  )
  .input(z.void())
  .output(listUsersOutputSchema)
  .handler(async () => {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({
      perPage: 200,
    });
    if (error) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: error.message });
    }
    return { items: data.users.map(serializeSupabaseUser) };
  });

const updateRole = adminBase
  .meta(
    openapi({
      method: 'PATCH',
      path: '/users/{id}/role',
      tags: ['Users'],
      summary: 'Update user role',
      description: 'Update a user role in Supabase Auth app_metadata. Admin only.',
    }),
  )
  .input(updateUserRoleInputSchema)
  .output(workspaceUserSchema)
  .handler(async ({ context, input }) => {
    if (input.id === context.user.id && input.role !== 'admin') {
      throw new ORPCError('BAD_REQUEST', {
        message: 'You cannot demote your own admin account.',
      });
    }

    const { data, error } = await supabaseAdmin.auth.admin.updateUserById(input.id, {
      app_metadata: { role: input.role },
    });

    if (error || !data.user) {
      throw new ORPCError('NOT_FOUND', {
        message: error?.message ?? 'User not found',
      });
    }

    return serializeSupabaseUser(data.user);
  });

export const users = {
  list,
  updateRole,
};
