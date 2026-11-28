import type { IncomingHttpHeaders } from 'node:http';
import { ORPCError, os } from '@orpc/server';
import { fromNodeHeaders } from 'better-auth/node';
import type { Database } from './db/index.js';
import { auth } from './lib/auth.js';

export type AuthSession = Awaited<ReturnType<typeof auth.api.getSession>>;

export interface Context {
  headers: IncomingHttpHeaders;
  db: Database;
  authSession?: AuthSession;
}

export const base = os.$context<Context>();

export const requireAuth = base.middleware(async ({ context, next }) => {
  const session =
    context.authSession !== undefined
      ? context.authSession
      : await auth.api.getSession({
          headers: fromNodeHeaders(context.headers),
        });

  if (!session) {
    throw new ORPCError('UNAUTHORIZED', {
      message: 'Authentication required. Please sign in to continue.',
    });
  }

  return next({
    context: {
      session: session.session,
      user: session.user,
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
