import type { IncomingHttpHeaders } from 'node:http';
import { ORPCError, os } from '@orpc/server';
import type { Database } from './db/index.js';
import { supabaseAdmin } from './lib/supabase.js';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member' | 'customer';
}

export interface Context {
  headers: IncomingHttpHeaders;
  db: Database;
}

export const base = os.$context<Context>();

export const requireAuth = base.middleware(async ({ context, next }) => {
  const authHeader = context.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    throw new ORPCError('UNAUTHORIZED', {
      message: 'Authentication required. Please sign in to continue.',
    });
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    throw new ORPCError('UNAUTHORIZED', {
      message: 'Invalid or expired session token.',
    });
  }

  const meta = data.user.user_metadata ?? {};
  const appRole = data.user.app_metadata?.role;
  const resolvedRole: AuthUser['role'] =
    appRole === 'admin'
      ? 'admin'
      : appRole === 'member'
        ? 'member'
        : appRole === 'customer'
          ? 'customer'
          : meta.signup_source === 'crm' || meta.role === 'member'
            ? 'member'
            : 'customer';

  const authUser: AuthUser = {
    id: data.user.id,
    email: data.user.email ?? '',
    name: (meta.full_name as string) || (meta.name as string) || data.user.email || 'User',
    role: resolvedRole,
  };

  return next({
    context: {
      user: authUser,
      session: { user: authUser },
    },
  });
});

export const authedBase = base.use(requireAuth);

export const adminBase = authedBase.use(async ({ context, next }) => {
  if (context.user.role !== 'admin') {
    throw new ORPCError('FORBIDDEN', {
      message: 'Admin access required. Members have read-only access.',
    });
  }
  return next();
});
