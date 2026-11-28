import { oc } from '@orpc/contract';
import * as z from 'zod';
import { blogsContract } from './blogs.contract.js';
import { mcpKeysContract } from './mcp-keys.contract.js';
import { usersContract } from './users.contract.js';

export const statusOutputSchema = z.object({
  message: z.string(),
  timestamp: z.string(),
  status: z.literal('healthy'),
});

export const appContract = {
  health: oc.output(statusOutputSchema),
  api: oc.output(statusOutputSchema),
  blogs: blogsContract,
  mcpKeys: mcpKeysContract,
  users: usersContract,
};

export type AppContract = typeof appContract;

export * from './blogs.contract.js';
export * from './mcp-keys.contract.js';
export * from './users.contract.js';
