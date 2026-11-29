import { randomUUID } from 'node:crypto';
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
import { catalogAuditLog } from '../../db/schema.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import { adminBase } from '../../orpc.js';

function resolveAccountRole(u: User): 'admin' | 'member' | 'customer' {
  const appRole = u.app_metadata?.role;
  if (appRole === 'admin') return 'admin';
  if (appRole === 'member') return 'member';
  if (appRole === 'customer') return 'customer';
  const meta = u.user_metadata ?? {};
  if (meta.signup_source === 'crm' || meta.role === 'member') return 'member';
  return 'customer';
}

function serializeSupabaseUser(u: User): WorkspaceUserDTO {
  const meta = u.user_metadata ?? {};
  const resolvedRole = resolveAccountRole(u);
  return {
    id: u.id,
    name: (meta.full_name as string) || (meta.name as string) || u.email || 'User',
    email: u.email ?? '',
    image: (meta.avatar_url as string) || null,
    role: resolvedRole,
    createdAt: u.created_at,
  };
}

const list = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/users',
      tags: ['Users'],
      summary: 'List CRM staff users',
      description:
        'List CRM staff users (member and admin roles) from Supabase Auth, excluding storefront customers. Admin only.',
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
    const staffUsers = data.users.filter((u) => {
      const role = resolveAccountRole(u);
      return role === 'admin' || role === 'member';
    });
    return { items: staffUsers.map(serializeSupabaseUser) };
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
    if (input.userId === context.user.id && input.role !== 'admin') {
      throw new ORPCError('BAD_REQUEST', {
        message: 'You cannot demote your own admin account.',
      });
    }

    const { data, error } = await supabaseAdmin.auth.admin.updateUserById(input.userId, {
      app_metadata: { role: input.role },
    });

    if (error || !data.user) {
      throw new ORPCError('NOT_FOUND', {
        message: error?.message ?? 'User not found',
      });
    }

    const updatedUser = serializeSupabaseUser(data.user);

    await context.db.insert(catalogAuditLog).values({
      id: `aud_${randomUUID().replaceAll('-', '').slice(0, 16)}`,
      entityType: 'publish',
      entityId: updatedUser.id,
      entityName: updatedUser.email,
      action: 'role_change',
      summary: `Updated role for "${updatedUser.email}" to "${updatedUser.role}"`,
      actorUserId: context.user.id,
      actorEmail: context.user.email,
      actorName: context.user.name,
      changes: { targetUserId: updatedUser.id, role: updatedUser.role },
    });

    return updatedUser;
  });

export const users = {
  list,
  updateRole,
};
