import { randomUUID } from 'node:crypto';
import {
  createQuoteInputSchema,
  getQuoteByIdInputSchema,
  quoteSnapshotSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, asc, eq, inArray } from 'drizzle-orm';
import {
  catalogCategory,
  catalogPricingRule,
  catalogProduct,
  catalogProductOptionGroup,
  catalogProductOptionValue,
  quoteSnapshot,
} from '../../db/schema.js';
import { base } from '../../orpc.js';
import { QUOTE_TTL_MS, QuoteValidationError, validateAndComputeQuote } from './quote.pricing.js';

const create = base
  .meta(
    openapi({
      method: 'POST',
      path: '/quotes',
      tags: ['Quotes'],
      summary: 'Create authoritative quote snapshot',
      description:
        'Validates product options and quantity, computes authoritative server pricing, and stores a time-bounded quote snapshot.',
    }),
  )
  .input(createQuoteInputSchema)
  .output(quoteSnapshotSchema)
  .handler(async ({ context, input }) => {
    const [category] = await context.db
      .select({
        id: catalogCategory.id,
        slug: catalogCategory.slug,
        status: catalogCategory.status,
      })
      .from(catalogCategory)
      .where(eq(catalogCategory.slug, input.categorySlug))
      .limit(1);

    if (!category || category.status !== 'active') {
      throw new ORPCError('NOT_FOUND', {
        message: `Category "${input.categorySlug}" is not available.`,
      });
    }

    const [product] = await context.db
      .select()
      .from(catalogProduct)
      .where(
        and(eq(catalogProduct.categoryId, category.id), eq(catalogProduct.slug, input.productSlug)),
      )
      .limit(1);

    if (!product) {
      throw new ORPCError('NOT_FOUND', {
        message: `Product "${input.productSlug}" was not found.`,
      });
    }

    const [groups, pricingRules] = await Promise.all([
      context.db
        .select()
        .from(catalogProductOptionGroup)
        .where(eq(catalogProductOptionGroup.productId, product.id))
        .orderBy(asc(catalogProductOptionGroup.sortOrder)),
      context.db
        .select()
        .from(catalogPricingRule)
        .where(eq(catalogPricingRule.productId, product.id))
        .limit(1),
    ]);
    const pricingRule = pricingRules[0] ?? null;

    const groupIds = groups.map((g) => g.id);
    const values =
      groupIds.length > 0
        ? await context.db
            .select()
            .from(catalogProductOptionValue)
            .where(inArray(catalogProductOptionValue.groupId, groupIds))
            .orderBy(asc(catalogProductOptionValue.sortOrder))
        : [];

    const valuesByGroup = new Map<string, typeof values>();
    for (const v of values) {
      const list = valuesByGroup.get(v.groupId) ?? [];
      list.push(v);
      valuesByGroup.set(v.groupId, list);
    }

    let computed;
    try {
      computed = validateAndComputeQuote(
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          status: product.status,
          isSampleData: product.isSampleData,
          minQuantity: product.minQuantity,
          maxQuantity: product.maxQuantity,
          optionGroups: groups.map((g) => ({
            key: g.key,
            label: g.label,
            required: g.required,
            values: (valuesByGroup.get(g.id) ?? []).map((v) => ({
              value: v.value,
              label: v.label,
            })),
          })),
          pricingRule,
        },
        input.selectedOptions,
        input.quantity,
        {
          customDimensions: input.customDimensions,
          orientation: input.orientation,
        },
      );
    } catch (err) {
      if (err instanceof QuoteValidationError) {
        throw new ORPCError('BAD_REQUEST', { message: err.message });
      }
      throw err;
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + QUOTE_TTL_MS);
    const quoteId = `qt_${randomUUID().replaceAll('-', '').slice(0, 16)}`;

    await context.db.insert(quoteSnapshot).values({
      id: quoteId,
      productId: product.id,
      categorySlug: category.slug,
      productSlug: product.slug,
      productName: product.name,
      quantity: input.quantity,
      selectedOptions: computed.selectedOptions,
      breakdown: computed.breakdown,
      expiresAt,
      createdAt: now,
    });

    return {
      quoteId,
      productId: product.id,
      categorySlug: category.slug,
      productSlug: product.slug,
      productName: product.name,
      quantity: input.quantity,
      selectedOptions: computed.selectedOptions,
      breakdown: computed.breakdown,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };
  });

const getById = base
  .meta(
    openapi({
      method: 'GET',
      path: '/quotes/{quoteId}',
      tags: ['Quotes'],
      summary: 'Get quote snapshot by ID',
      description: 'Retrieves a persisted quote snapshot and rejects expired quotes.',
    }),
  )
  .input(getQuoteByIdInputSchema)
  .output(quoteSnapshotSchema)
  .handler(async ({ context, input }) => {
    const [row] = await context.db
      .select()
      .from(quoteSnapshot)
      .where(eq(quoteSnapshot.id, input.quoteId))
      .limit(1);

    if (!row) {
      throw new ORPCError('NOT_FOUND', {
        message: `Quote "${input.quoteId}" was not found.`,
      });
    }

    if (row.expiresAt.getTime() <= Date.now()) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'This quote has expired. Please refresh to calculate a new quote.',
      });
    }

    return {
      quoteId: row.id,
      productId: row.productId,
      categorySlug: row.categorySlug,
      productSlug: row.productSlug,
      productName: row.productName,
      quantity: row.quantity,
      selectedOptions: row.selectedOptions,
      breakdown: row.breakdown,
      createdAt: row.createdAt.toISOString(),
      expiresAt: row.expiresAt.toISOString(),
    };
  });

export const quote = {
  create,
  getById,
};
