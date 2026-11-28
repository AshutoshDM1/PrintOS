import crypto from 'node:crypto';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { mcpApiKey } from '../../db/schema.js';
import { adminBase, authedBase } from '../../orpc.js';
import {
  createMcpKeyInputSchema,
  createMcpKeyOutputSchema,
  deleteMcpKeyInputSchema,
  deleteMcpKeyOutputSchema,
  listMcpKeysOutputSchema,
  mcpKeySchema,
  revokeMcpKeyInputSchema,
} from './mcp-keys.validation.js';

export function hashMcpKey(rawKey: string): string {
  return crypto.createHash('sha256').update(rawKey).digest('hex');
}

function serializeMcpKey(row: typeof mcpApiKey.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    keyPrefix: row.keyPrefix,
    lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
    revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

const list = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/mcp-keys',
      tags: ['MCP Keys'],
      summary: 'List MCP API keys',
    }),
  )
  .input(z.void())
  .output(listMcpKeysOutputSchema)
  .handler(async ({ context }) => {
    const rows = await context.db.select().from(mcpApiKey).orderBy(desc(mcpApiKey.createdAt));
    return { items: rows.map(serializeMcpKey) };
  });

const create = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/mcp-keys',
      tags: ['MCP Keys'],
      summary: 'Create a new MCP API key',
    }),
  )
  .input(createMcpKeyInputSchema)
  .output(createMcpKeyOutputSchema)
  .handler(async ({ context, input }) => {
    const rawSecret = crypto.randomBytes(24).toString('hex');
    const rawKey = `opx_mcp_${rawSecret}`;
    const keyHash = hashMcpKey(rawKey);
    const keyPrefix = `${rawKey.slice(0, 14)}...`;

    const [created] = await context.db
      .insert(mcpApiKey)
      .values({
        name: input.name,
        keyHash,
        keyPrefix,
        userId: context.user.id,
      })
      .returning();

    if (!created) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Failed to create MCP API key.',
      });
    }

    return {
      key: serializeMcpKey(created),
      rawKey,
    };
  });

const revoke = adminBase
  .meta(
    openapi({
      method: 'DELETE',
      path: '/mcp-keys/{id}',
      tags: ['MCP Keys'],
      summary: 'Revoke an MCP API key',
    }),
  )
  .input(revokeMcpKeyInputSchema)
  .output(mcpKeySchema)
  .handler(async ({ context, input }) => {
    const [updated] = await context.db
      .update(mcpApiKey)
      .set({ revokedAt: new Date() })
      .where(eq(mcpApiKey.id, input.id))
      .returning();

    if (!updated) {
      throw new ORPCError('NOT_FOUND', { message: 'MCP API key not found.' });
    }

    return serializeMcpKey(updated);
  });

const remove = adminBase
  .meta(
    openapi({
      method: 'DELETE',
      path: '/mcp-keys/{id}/permanent',
      tags: ['MCP Keys'],
      summary: 'Permanently delete an MCP API key',
    }),
  )
  .input(deleteMcpKeyInputSchema)
  .output(deleteMcpKeyOutputSchema)
  .handler(async ({ context, input }) => {
    const [deleted] = await context.db
      .delete(mcpApiKey)
      .where(eq(mcpApiKey.id, input.id))
      .returning({ id: mcpApiKey.id });

    if (!deleted) {
      throw new ORPCError('NOT_FOUND', { message: 'MCP API key not found.' });
    }

    return { id: deleted.id };
  });

export const mcpKeys = {
  list,
  create,
  revoke,
  remove,
};
