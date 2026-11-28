import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { betterAuth } from 'better-auth';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret) {
  throw new Error('Missing required environment variable: BETTER_AUTH_SECRET');
}

const baseURL = process.env.BETTER_AUTH_URL;
if (!baseURL) {
  throw new Error('Missing required environment variable: BETTER_AUTH_URL');
}

const corsOrigins = process.env.CORS_ORIGINS;
if (!corsOrigins) {
  throw new Error('Missing required environment variable: CORS_ORIGINS');
}

const googleClientId = process.env.GOOGLE_CLIENT_ID;
if (!googleClientId) {
  throw new Error('Missing required environment variable: GOOGLE_CLIENT_ID');
}

const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
if (!googleClientSecret) {
  throw new Error('Missing required environment variable: GOOGLE_CLIENT_SECRET');
}

export const trustedOrigins = corsOrigins
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const DEFAULT_USER_AVATAR_URL =
  'https://aset-s3.elitecoder.tech/user_3IAXHlzxrYxIoh5F572W5czSE7h/12c90a7c-4250-4b4c-9b93-899a53048105/86e2e88a-b9fd-4dbf-8f76-008725eaae0e-face.webp';

export const auth = betterAuth({
  secret,
  baseURL,
  trustedOrigins,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  user: {
    additionalFields: {
      role: {
        type: 'string',
        defaultValue: 'member',
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: user.role || 'member',
            image: user.image || DEFAULT_USER_AVATAR_URL,
          },
        }),
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    },
  },
});

export type Auth = typeof auth;
