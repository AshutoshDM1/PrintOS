import { oc } from '@orpc/contract';
import * as z from 'zod';

export const mcpKeySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  keyPrefix: z.string(),
  lastUsedAt: z.string().nullable(),
  revokedAt: z.string().nullable(),
  createdAt: z.string(),
});

export const createMcpKeyInputSchema = z.object({
  name: z.string().trim().min(1, 'Key name is required.').max(80),
});

export const createMcpKeyOutputSchema = z.object({
  key: mcpKeySchema,
  rawKey: z.string(),
});

export const revokeMcpKeyInputSchema = z.object({
  id: z.string().uuid(),
});

export const deleteMcpKeyInputSchema = z.object({
  id: z.string().uuid(),
});

export const deleteMcpKeyOutputSchema = z.object({
  id: z.string().uuid(),
});

export const listMcpKeysOutputSchema = z.object({
  items: z.array(mcpKeySchema),
});

export type McpKeyDTO = z.infer<typeof mcpKeySchema>;

export const mcpKeysContract = {
  list: oc.input(z.void()).output(listMcpKeysOutputSchema),
  create: oc.input(createMcpKeyInputSchema).output(createMcpKeyOutputSchema),
  revoke: oc.input(revokeMcpKeyInputSchema).output(mcpKeySchema),
  remove: oc.input(deleteMcpKeyInputSchema).output(deleteMcpKeyOutputSchema),
};
