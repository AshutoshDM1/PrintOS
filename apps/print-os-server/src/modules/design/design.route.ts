import { randomUUID } from 'node:crypto';
import {
  designIdInputSchema,
  listDesignsOutputSchema,
  saveDesignInputSchema,
  savedDesignSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, desc, eq } from 'drizzle-orm';
import { savedDesign } from '../../db/schema.js';
import { authedBase } from '../../orpc.js';

function toDesignDTO(row: typeof savedDesign.$inferSelect) {
  return {
    id: row.id,
    userId: row.userId,
    productId: row.productId,
    name: row.name,
    designJson: row.designJson,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const save = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/designs',
      tags: ['Designs'],
      summary: 'Create or update an editable saved design',
    }),
  )
  .input(saveDesignInputSchema)
  .output(savedDesignSchema)
  .handler(async ({ context, input }) => {
    if (input.id) {
      const [existing] = await context.db
        .select()
        .from(savedDesign)
        .where(and(eq(savedDesign.id, input.id), eq(savedDesign.userId, context.user.id)))
        .limit(1);

      if (!existing) {
        throw new ORPCError('NOT_FOUND', { message: 'Saved design not found.' });
      }

      const [updated] = await context.db
        .update(savedDesign)
        .set({
          name: input.name,
          productId: input.productId,
          designJson: input.designJson,
        })
        .where(eq(savedDesign.id, existing.id))
        .returning();

      if (!updated) {
        throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to update design.' });
      }
      return toDesignDTO(updated);
    }

    const id = `dsn_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
    const [created] = await context.db
      .insert(savedDesign)
      .values({
        id,
        userId: context.user.id,
        productId: input.productId,
        name: input.name,
        designJson: input.designJson,
      })
      .returning();

    if (!created) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to save design.' });
    }
    return toDesignDTO(created);
  });

const list = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/designs',
      tags: ['Designs'],
      summary: 'List saved designs for current customer',
    }),
  )
  .output(listDesignsOutputSchema)
  .handler(async ({ context }) => {
    const rows = await context.db
      .select()
      .from(savedDesign)
      .where(eq(savedDesign.userId, context.user.id))
      .orderBy(desc(savedDesign.updatedAt));

    return { items: rows.map(toDesignDTO) };
  });

const getById = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/designs/{designId}',
      tags: ['Designs'],
      summary: 'Get a saved design by ID',
    }),
  )
  .input(designIdInputSchema)
  .output(savedDesignSchema)
  .handler(async ({ context, input }) => {
    const [row] = await context.db
      .select()
      .from(savedDesign)
      .where(and(eq(savedDesign.id, input.designId), eq(savedDesign.userId, context.user.id)))
      .limit(1);

    if (!row) {
      throw new ORPCError('NOT_FOUND', { message: 'Saved design not found.' });
    }
    return toDesignDTO(row);
  });

const remove = authedBase
  .meta(
    openapi({
      method: 'DELETE',
      path: '/designs/{designId}',
      tags: ['Designs'],
      summary: 'Delete a saved design owned by the current customer',
    }),
  )
  .input(designIdInputSchema)
  .handler(async ({ context, input }) => {
    const deleted = await context.db
      .delete(savedDesign)
      .where(and(eq(savedDesign.id, input.designId), eq(savedDesign.userId, context.user.id)))
      .returning({ id: savedDesign.id });

    if (deleted.length === 0) {
      throw new ORPCError('NOT_FOUND', { message: 'Saved design not found.' });
    }
    return { deleted: true };
  });

export const design = {
  save,
  list,
  getById,
  delete: remove,
};
