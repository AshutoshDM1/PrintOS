import { randomUUID } from 'node:crypto';
import {
  adminCatalogOverviewSchema,
  adminProductEditorDetailSchema,
  adminProductIdInputSchema,
  catalogCategorySchema,
  catalogPricingRuleSchema,
  catalogProductDetailSchema,
  catalogProductTemplateSchema,
  type CatalogAuditEntityType,
  previewProductQuoteInputSchema,
  previewProductQuoteOutputSchema,
  publishCatalogChangesInputSchema,
  publishCatalogChangesOutputSchema,
  upsertCategoryInputSchema,
  upsertPricingRuleInputSchema,
  upsertProductInputSchema,
  upsertTemplateInputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { asc, desc, eq, inArray } from 'drizzle-orm';
import type { Database } from '../../db/index.js';
import {
  catalogAuditLog,
  catalogCategory,
  catalogPricingRule,
  catalogProduct,
  catalogProductOptionGroup,
  catalogProductOptionValue,
  catalogProductTemplate,
} from '../../db/schema.js';
import { adminBase, type AuthUser } from '../../orpc.js';
import { QuoteValidationError, validateAndComputeQuote } from '../quote/quote.pricing.js';

const RESTRICTED_COMING_SOON_SLUGS = new Set(['trophies', 'laser-cut-work']);

async function recordAuditLog(
  db: Database,
  actor: AuthUser,
  params: {
    entityType: CatalogAuditEntityType;
    entityId: string;
    entityName: string;
    action: string;
    summary: string;
    changes?: Record<string, unknown>;
  },
) {
  const id = `aud_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
  await db.insert(catalogAuditLog).values({
    id,
    entityType: params.entityType,
    entityId: params.entityId,
    entityName: params.entityName,
    action: params.action,
    summary: params.summary,
    actorUserId: actor.id,
    actorEmail: actor.email,
    actorName: actor.name,
    changes: params.changes ?? null,
  });
  return id;
}

function mapAuditRow(row: typeof catalogAuditLog.$inferSelect) {
  return {
    id: row.id,
    entityType: row.entityType,
    entityId: row.entityId,
    entityName: row.entityName,
    action: row.action,
    summary: row.summary,
    actorUserId: row.actorUserId,
    actorEmail: row.actorEmail,
    actorName: row.actorName,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapPricingRuleRow(row: typeof catalogPricingRule.$inferSelect) {
  return {
    id: row.id,
    productId: row.productId,
    version: row.version,
    currency: row.currency,
    taxRate: row.taxRate,
    baseUnitPrice: row.baseUnitPrice,
    optionAdjustments: row.optionAdjustments,
    quantityBreaks: row.quantityBreaks,
    isSamplePricing: row.isSamplePricing,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function mapTemplateRow(row: typeof catalogProductTemplate.$inferSelect) {
  return {
    id: row.id,
    productId: row.productId,
    productFamily: row.productFamily,
    printAreaWidthMm: row.printAreaWidthMm,
    printAreaHeightMm: row.printAreaHeightMm,
    bleedMm: row.bleedMm,
    safeMarginMm: row.safeMarginMm,
    minDpi: row.minDpi,
    colorProfile: row.colorProfile,
    supportedFonts: row.supportedFonts,
    outputNamingPattern: row.outputNamingPattern,
    allowVariableData: row.allowVariableData,
    placeholders: row.placeholders,
    editorNotes: row.editorNotes ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function loadProductDetailOrThrow(db: Database, productId: string) {
  const [product] = await db
    .select()
    .from(catalogProduct)
    .where(eq(catalogProduct.id, productId))
    .limit(1);

  if (!product) {
    throw new ORPCError('NOT_FOUND', { message: `Product "${productId}" not found.` });
  }

  const [category] = await db
    .select()
    .from(catalogCategory)
    .where(eq(catalogCategory.id, product.categoryId))
    .limit(1);

  if (!category) {
    throw new ORPCError('NOT_FOUND', { message: 'Parent category not found.' });
  }

  const [groups, pricingRules, templates, auditRows] = await Promise.all([
    db
      .select()
      .from(catalogProductOptionGroup)
      .where(eq(catalogProductOptionGroup.productId, product.id))
      .orderBy(asc(catalogProductOptionGroup.sortOrder)),
    db
      .select()
      .from(catalogPricingRule)
      .where(eq(catalogPricingRule.productId, product.id))
      .limit(1),
    db
      .select()
      .from(catalogProductTemplate)
      .where(eq(catalogProductTemplate.productId, product.id))
      .limit(1),
    db
      .select()
      .from(catalogAuditLog)
      .where(eq(catalogAuditLog.entityId, product.id))
      .orderBy(desc(catalogAuditLog.createdAt))
      .limit(20),
  ]);

  const groupIds = groups.map((g) => g.id);
  const values =
    groupIds.length > 0
      ? await db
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

  const detail = {
    id: product.id,
    categoryId: product.categoryId,
    categorySlug: category.slug,
    slug: product.slug,
    name: product.name,
    tagline: product.tagline,
    description: product.description,
    status: product.status,
    isSampleData: product.isSampleData,
    minQuantity: product.minQuantity,
    maxQuantity: product.maxQuantity,
    constraintsNote: product.constraintsNote ?? null,
    optionGroups: groups.map((g) => ({
      id: g.id,
      key: g.key,
      label: g.label,
      description: g.description ?? null,
      required: g.required,
      sortOrder: g.sortOrder,
      values: (valuesByGroup.get(g.id) ?? []).map((v) => ({
        id: v.id,
        value: v.value,
        label: v.label,
        isDefault: v.isDefault,
        sortOrder: v.sortOrder,
      })),
    })),
  };

  return {
    product: detail,
    category: {
      id: category.id,
      slug: category.slug,
      name: category.name,
      tagline: category.tagline,
      description: category.description,
      specs: category.specs,
      status: category.status,
      sortOrder: category.sortOrder,
    },
    pricingRule: pricingRules[0] ? mapPricingRuleRow(pricingRules[0]) : null,
    template: templates[0] ? mapTemplateRow(templates[0]) : null,
    auditLogs: auditRows.map(mapAuditRow),
  };
}

function buildDefaultOptionSelection(
  optionGroups: Array<{
    key: string;
    required: boolean;
    values: Array<{ value: string; isDefault: boolean }>;
  }>,
): Record<string, string> {
  const selected: Record<string, string> = {};
  for (const group of optionGroups) {
    if (!group.required) continue;
    const def = group.values.find((v) => v.isDefault) ?? group.values[0];
    if (def) {
      selected[group.key] = def.value;
    }
  }
  return selected;
}

const getOverview = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/catalog',
      tags: ['Admin Catalog'],
      summary: 'List all categories, products (including archived), and recent catalog audit logs',
    }),
  )
  .output(adminCatalogOverviewSchema)
  .handler(async ({ context }) => {
    const [categories, products, auditRows] = await Promise.all([
      context.db.select().from(catalogCategory).orderBy(asc(catalogCategory.sortOrder)),
      context.db.select().from(catalogProduct).orderBy(asc(catalogProduct.name)),
      context.db.select().from(catalogAuditLog).orderBy(desc(catalogAuditLog.createdAt)).limit(25),
    ]);

    const categorySlugById = new Map(categories.map((c) => [c.id, c.slug]));

    return {
      categories: categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        tagline: c.tagline,
        description: c.description,
        specs: c.specs,
        status: c.status,
        sortOrder: c.sortOrder,
      })),
      products: products.map((p) => ({
        id: p.id,
        categoryId: p.categoryId,
        categorySlug: categorySlugById.get(p.categoryId) ?? '',
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        description: p.description,
        status: p.status,
        isSampleData: p.isSampleData,
        minQuantity: p.minQuantity,
        maxQuantity: p.maxQuantity,
      })),
      recentAuditLogs: auditRows.map(mapAuditRow),
    };
  });

const getProductDetail = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/catalog/products/{productId}',
      tags: ['Admin Catalog'],
      summary:
        'Get full product, option groups, pricing rule, template, and audit logs for editing',
    }),
  )
  .input(adminProductIdInputSchema)
  .output(adminProductEditorDetailSchema)
  .handler(async ({ context, input }) => {
    return loadProductDetailOrThrow(context.db, input.productId);
  });

const upsertCategory = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/catalog/categories',
      tags: ['Admin Catalog'],
      summary: 'Create or update a catalog category',
    }),
  )
  .input(upsertCategoryInputSchema)
  .output(catalogCategorySchema)
  .handler(async ({ context, input }) => {
    if (
      RESTRICTED_COMING_SOON_SLUGS.has(input.slug) &&
      input.status === 'active' &&
      !input.confirmActivateRestricted
    ) {
      throw new ORPCError('BAD_REQUEST', {
        message:
          'Trophies and Laser-cut Work cannot be activated until production options and rates are confirmed.',
      });
    }

    const existingBySlug = await context.db
      .select()
      .from(catalogCategory)
      .where(eq(catalogCategory.slug, input.slug))
      .limit(1);

    if (existingBySlug[0] && existingBySlug[0].id !== input.id) {
      throw new ORPCError('CONFLICT', {
        message: `Category slug "${input.slug}" is already in use.`,
      });
    }

    if (input.id) {
      const [updated] = await context.db
        .update(catalogCategory)
        .set({
          slug: input.slug,
          name: input.name,
          tagline: input.tagline,
          description: input.description,
          specs: input.specs,
          status: input.status,
          sortOrder: input.sortOrder,
        })
        .where(eq(catalogCategory.id, input.id))
        .returning();

      if (!updated) {
        throw new ORPCError('NOT_FOUND', { message: `Category "${input.id}" not found.` });
      }

      await recordAuditLog(context.db, context.user, {
        entityType: 'category',
        entityId: updated.id,
        entityName: updated.name,
        action: 'update',
        summary: `Updated category "${updated.name}" (${updated.status})`,
        changes: { status: updated.status, slug: updated.slug, sortOrder: updated.sortOrder },
      });

      return {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        tagline: updated.tagline,
        description: updated.description,
        specs: updated.specs,
        status: updated.status,
        sortOrder: updated.sortOrder,
      };
    }

    const id = `cat_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
    const [created] = await context.db
      .insert(catalogCategory)
      .values({
        id,
        slug: input.slug,
        name: input.name,
        tagline: input.tagline,
        description: input.description,
        specs: input.specs,
        status: input.status,
        sortOrder: input.sortOrder,
      })
      .returning();

    if (!created) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to create category.' });
    }

    await recordAuditLog(context.db, context.user, {
      entityType: 'category',
      entityId: created.id,
      entityName: created.name,
      action: 'create',
      summary: `Created category "${created.name}" (${created.status})`,
      changes: { status: created.status, slug: created.slug },
    });

    return {
      id: created.id,
      slug: created.slug,
      name: created.name,
      tagline: created.tagline,
      description: created.description,
      specs: created.specs,
      status: created.status,
      sortOrder: created.sortOrder,
    };
  });

const upsertProduct = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/catalog/products',
      tags: ['Admin Catalog'],
      summary: 'Create or update a catalog product and its option groups/values',
    }),
  )
  .input(upsertProductInputSchema)
  .output(catalogProductDetailSchema)
  .handler(async ({ context, input }) => {
    if (input.minQuantity > input.maxQuantity) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Minimum quantity cannot exceed maximum quantity.',
      });
    }

    const groupKeys = new Set<string>();
    for (const group of input.optionGroups) {
      if (groupKeys.has(group.key)) {
        throw new ORPCError('BAD_REQUEST', {
          message: `Duplicate option group key "${group.key}".`,
        });
      }
      groupKeys.add(group.key);

      const valueKeys = new Set<string>();
      for (const val of group.values) {
        if (valueKeys.has(val.value)) {
          throw new ORPCError('BAD_REQUEST', {
            message: `Duplicate option value "${val.value}" in group "${group.label}".`,
          });
        }
        valueKeys.add(val.value);
      }
    }

    const [category] = await context.db
      .select()
      .from(catalogCategory)
      .where(eq(catalogCategory.id, input.categoryId))
      .limit(1);

    if (!category) {
      throw new ORPCError('NOT_FOUND', { message: 'Selected category was not found.' });
    }

    const existingBySlug = await context.db
      .select()
      .from(catalogProduct)
      .where(eq(catalogProduct.slug, input.slug))
      .limit(1);

    if (existingBySlug[0] && existingBySlug[0].id !== input.id) {
      throw new ORPCError('CONFLICT', {
        message: `Product slug "${input.slug}" is already in use.`,
      });
    }

    const productId = input.id ?? `prod_${randomUUID().replaceAll('-', '').slice(0, 12)}`;

    if (input.status === 'active') {
      const existingRules = input.id
        ? await context.db
            .select()
            .from(catalogPricingRule)
            .where(eq(catalogPricingRule.productId, input.id))
            .limit(1)
        : [];
      const pricingRule = existingRules[0] ?? null;

      try {
        validateAndComputeQuote(
          {
            id: productId,
            slug: input.slug,
            name: input.name,
            status: input.status,
            isSampleData: input.isSampleData,
            minQuantity: input.minQuantity,
            maxQuantity: input.maxQuantity,
            optionGroups: input.optionGroups.map((g) => ({
              key: g.key,
              label: g.label,
              required: g.required,
              values: g.values.map((v) => ({ value: v.value, label: v.label })),
            })),
            pricingRule,
          },
          buildDefaultOptionSelection(input.optionGroups),
          input.minQuantity,
        );
      } catch (err) {
        throw new ORPCError('BAD_REQUEST', {
          message:
            err instanceof QuoteValidationError
              ? `Cannot activate product without a valid quote configuration: ${err.message}`
              : 'Invalid product quote configuration.',
        });
      }
    }

    await context.db.transaction(async (tx) => {
      if (input.id) {
        const [updated] = await tx
          .update(catalogProduct)
          .set({
            categoryId: input.categoryId,
            slug: input.slug,
            name: input.name,
            tagline: input.tagline,
            description: input.description,
            status: input.status,
            isSampleData: input.isSampleData,
            minQuantity: input.minQuantity,
            maxQuantity: input.maxQuantity,
            constraintsNote: input.constraintsNote ?? null,
          })
          .where(eq(catalogProduct.id, input.id))
          .returning();

        if (!updated) {
          throw new ORPCError('NOT_FOUND', { message: `Product "${input.id}" not found.` });
        }

        await tx
          .delete(catalogProductOptionGroup)
          .where(eq(catalogProductOptionGroup.productId, input.id));
      } else {
        await tx.insert(catalogProduct).values({
          id: productId,
          categoryId: input.categoryId,
          slug: input.slug,
          name: input.name,
          tagline: input.tagline,
          description: input.description,
          status: input.status,
          isSampleData: input.isSampleData,
          minQuantity: input.minQuantity,
          maxQuantity: input.maxQuantity,
          constraintsNote: input.constraintsNote ?? null,
        });
      }

      for (const [gIdx, group] of input.optionGroups.entries()) {
        const groupId = group.id ?? `grp_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
        await tx.insert(catalogProductOptionGroup).values({
          id: groupId,
          productId,
          key: group.key,
          label: group.label,
          description: group.description ?? null,
          required: group.required,
          sortOrder: group.sortOrder ?? gIdx,
        });

        for (const [vIdx, val] of group.values.entries()) {
          const valueId = val.id ?? `opt_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
          await tx.insert(catalogProductOptionValue).values({
            id: valueId,
            groupId,
            value: val.value,
            label: val.label,
            isDefault: val.isDefault,
            sortOrder: val.sortOrder ?? vIdx,
          });
        }
      }
    });

    await recordAuditLog(context.db, context.user, {
      entityType: 'product',
      entityId: productId,
      entityName: input.name,
      action: input.id ? 'update' : 'create',
      summary: `${input.id ? 'Updated' : 'Created'} product "${input.name}" (${input.status})`,
      changes: {
        status: input.status,
        isSampleData: input.isSampleData,
        optionGroupCount: input.optionGroups.length,
      },
    });

    const detail = await loadProductDetailOrThrow(context.db, productId);
    return detail.product;
  });

const upsertPricingRule = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/catalog/pricing-rules',
      tags: ['Admin Catalog'],
      summary: 'Save or update authoritative pricing rule for a product',
    }),
  )
  .input(upsertPricingRuleInputSchema)
  .output(catalogPricingRuleSchema)
  .handler(async ({ context, input }) => {
    const detail = await loadProductDetailOrThrow(context.db, input.productId);
    const { product } = detail;

    const validOptions = new Map<string, Set<string>>();
    for (const g of product.optionGroups) {
      validOptions.set(g.key, new Set(g.values.map((v) => v.value)));
    }

    for (const adj of input.optionAdjustments) {
      const allowedValues = validOptions.get(adj.groupKey);
      if (!allowedValues || !allowedValues.has(adj.optionValue)) {
        throw new ORPCError('BAD_REQUEST', {
          message: `Pricing adjustment references unknown option "${adj.groupKey}=${adj.optionValue}".`,
        });
      }
    }

    const seenBreaks = new Set<number>();
    for (const brk of input.quantityBreaks) {
      if (seenBreaks.has(brk.minQuantity)) {
        throw new ORPCError('BAD_REQUEST', {
          message: `Duplicate quantity break for ${brk.minQuantity} units.`,
        });
      }
      seenBreaks.add(brk.minQuantity);
    }

    try {
      validateAndComputeQuote(
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          status: product.status,
          isSampleData: product.isSampleData,
          minQuantity: product.minQuantity,
          maxQuantity: product.maxQuantity,
          optionGroups: product.optionGroups.map((g) => ({
            key: g.key,
            label: g.label,
            required: g.required,
            values: g.values.map((v) => ({ value: v.value, label: v.label })),
          })),
          pricingRule: {
            currency: input.currency,
            taxRate: input.taxRate,
            baseUnitPrice: input.baseUnitPrice,
            optionAdjustments: input.optionAdjustments,
            quantityBreaks: input.quantityBreaks,
            isSamplePricing: input.isSamplePricing,
          },
        },
        buildDefaultOptionSelection(product.optionGroups),
        product.minQuantity,
        { allowInactivePreview: true },
      );
    } catch (err) {
      throw new ORPCError('BAD_REQUEST', {
        message:
          err instanceof QuoteValidationError
            ? err.message
            : 'Pricing rule failed quote validation.',
      });
    }

    const existing = detail.pricingRule;
    const nextVersion = existing ? existing.version + 1 : 1;

    let saved: typeof catalogPricingRule.$inferSelect | undefined;
    if (existing) {
      const [updated] = await context.db
        .update(catalogPricingRule)
        .set({
          version: nextVersion,
          currency: input.currency,
          taxRate: input.taxRate,
          baseUnitPrice: input.baseUnitPrice,
          optionAdjustments: input.optionAdjustments,
          quantityBreaks: input.quantityBreaks,
          isSamplePricing: input.isSamplePricing,
          updatedBy: context.user.id,
        })
        .where(eq(catalogPricingRule.id, existing.id))
        .returning();
      saved = updated;
    } else {
      const [created] = await context.db
        .insert(catalogPricingRule)
        .values({
          id: `prc_${randomUUID().replaceAll('-', '').slice(0, 12)}`,
          productId: product.id,
          version: 1,
          currency: input.currency,
          taxRate: input.taxRate,
          baseUnitPrice: input.baseUnitPrice,
          optionAdjustments: input.optionAdjustments,
          quantityBreaks: input.quantityBreaks,
          isSamplePricing: input.isSamplePricing,
          updatedBy: context.user.id,
        })
        .returning();
      saved = created;
    }

    if (!saved) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to save pricing rule.' });
    }

    await recordAuditLog(context.db, context.user, {
      entityType: 'pricing_rule',
      entityId: product.id,
      entityName: product.name,
      action: existing ? 'update' : 'create',
      summary: `Saved pricing rule v${saved.version} for "${product.name}" (base ${saved.baseUnitPrice} ${saved.currency})`,
      changes: {
        version: saved.version,
        baseUnitPrice: saved.baseUnitPrice,
        taxRate: saved.taxRate,
        currency: saved.currency,
        isSamplePricing: saved.isSamplePricing,
      },
    });

    return mapPricingRuleRow(saved);
  });

const upsertTemplate = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/catalog/templates',
      tags: ['Admin Catalog'],
      summary: 'Save or update print-area bounds and placeholder fitting rules for a product',
    }),
  )
  .input(upsertTemplateInputSchema)
  .output(catalogProductTemplateSchema)
  .handler(async ({ context, input }) => {
    const detail = await loadProductDetailOrThrow(context.db, input.productId);
    const { product } = detail;

    const placeholderKeys = new Set<string>();
    for (const p of input.placeholders) {
      if (placeholderKeys.has(p.key)) {
        throw new ORPCError('BAD_REQUEST', {
          message: `Duplicate placeholder key "${p.key}".`,
        });
      }
      placeholderKeys.add(p.key);

      if (p.minFontPt > p.maxFontPt) {
        throw new ORPCError('BAD_REQUEST', {
          message: `Placeholder "${p.label}" has minFontPt (${p.minFontPt}) > maxFontPt (${p.maxFontPt}).`,
        });
      }

      if (
        p.xMm + p.widthMm > input.printAreaWidthMm ||
        p.yMm + p.heightMm > input.printAreaHeightMm
      ) {
        throw new ORPCError('BAD_REQUEST', {
          message: `Placeholder "${p.label}" extends beyond the configured print area (${input.printAreaWidthMm}×${input.printAreaHeightMm} mm).`,
        });
      }
    }

    const existing = detail.template;
    let saved: typeof catalogProductTemplate.$inferSelect | undefined;

    if (existing) {
      const [updated] = await context.db
        .update(catalogProductTemplate)
        .set({
          productFamily: input.productFamily,
          printAreaWidthMm: input.printAreaWidthMm,
          printAreaHeightMm: input.printAreaHeightMm,
          bleedMm: input.bleedMm,
          safeMarginMm: input.safeMarginMm,
          minDpi: input.minDpi,
          colorProfile: input.colorProfile,
          supportedFonts: input.supportedFonts,
          outputNamingPattern: input.outputNamingPattern,
          allowVariableData: input.allowVariableData,
          placeholders: input.placeholders,
          editorNotes: input.editorNotes ?? null,
          updatedBy: context.user.id,
        })
        .where(eq(catalogProductTemplate.id, existing.id))
        .returning();
      saved = updated;
    } else {
      const [created] = await context.db
        .insert(catalogProductTemplate)
        .values({
          id: `tpl_${randomUUID().replaceAll('-', '').slice(0, 12)}`,
          productId: product.id,
          productFamily: input.productFamily,
          printAreaWidthMm: input.printAreaWidthMm,
          printAreaHeightMm: input.printAreaHeightMm,
          bleedMm: input.bleedMm,
          safeMarginMm: input.safeMarginMm,
          minDpi: input.minDpi,
          colorProfile: input.colorProfile,
          supportedFonts: input.supportedFonts,
          outputNamingPattern: input.outputNamingPattern,
          allowVariableData: input.allowVariableData,
          placeholders: input.placeholders,
          editorNotes: input.editorNotes ?? null,
          updatedBy: context.user.id,
        })
        .returning();
      saved = created;
    }

    if (!saved) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to save template.' });
    }

    await recordAuditLog(context.db, context.user, {
      entityType: 'template',
      entityId: product.id,
      entityName: product.name,
      action: existing ? 'update' : 'create',
      summary: `Updated template "${saved.productFamily}" (${saved.printAreaWidthMm}×${saved.printAreaHeightMm} mm, ${saved.placeholders.length} placeholders)`,
      changes: {
        productFamily: saved.productFamily,
        printAreaWidthMm: saved.printAreaWidthMm,
        printAreaHeightMm: saved.printAreaHeightMm,
        bleedMm: saved.bleedMm,
        minDpi: saved.minDpi,
      },
    });

    return mapTemplateRow(saved);
  });

const previewQuote = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/catalog/preview-quote',
      tags: ['Admin Catalog'],
      summary: 'Preview authoritative server quote for a product before publishing',
    }),
  )
  .input(previewProductQuoteInputSchema)
  .output(previewProductQuoteOutputSchema)
  .handler(async ({ context, input }) => {
    const detail = await loadProductDetailOrThrow(context.db, input.productId);
    const { product, category, pricingRule } = detail;

    const ruleForCalc = input.draftPricingRule ?? pricingRule;
    const warnings: string[] = [];

    if (category.status !== 'active') {
      warnings.push(
        `Category "${category.name}" is "${category.status}" (hidden from public quoting).`,
      );
    }
    if (product.status !== 'active') {
      warnings.push(`Product "${product.name}" is "${product.status}" (unavailable to customers).`);
    }
    if (product.isSampleData || ruleForCalc?.isSamplePricing) {
      warnings.push('Marked as sample data/pricing.');
    }

    try {
      const computed = validateAndComputeQuote(
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          status: product.status,
          isSampleData: product.isSampleData,
          minQuantity: product.minQuantity,
          maxQuantity: product.maxQuantity,
          optionGroups: product.optionGroups.map((g) => ({
            key: g.key,
            label: g.label,
            required: g.required,
            values: g.values.map((v) => ({ value: v.value, label: v.label })),
          })),
          pricingRule: ruleForCalc,
        },
        input.selectedOptions,
        input.quantity,
        { allowInactivePreview: true },
      );

      return {
        valid: true,
        selectedOptions: computed.selectedOptions,
        breakdown: computed.breakdown,
        warnings,
      };
    } catch (err) {
      throw new ORPCError('BAD_REQUEST', {
        message:
          err instanceof QuoteValidationError ? err.message : 'Unable to compute preview quote.',
      });
    }
  });

const publishChanges = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/catalog/publish',
      tags: ['Admin Catalog'],
      summary: 'Record catalog publish event and revalidate storefront cache',
    }),
  )
  .input(publishCatalogChangesInputSchema)
  .output(publishCatalogChangesOutputSchema)
  .handler(async ({ context, input }) => {
    let entityId = 'catalog';
    let entityName = 'PrintOS Catalog';

    if (input.productId) {
      const [prod] = await context.db
        .select({ id: catalogProduct.id, name: catalogProduct.name })
        .from(catalogProduct)
        .where(eq(catalogProduct.id, input.productId))
        .limit(1);
      if (prod) {
        entityId = prod.id;
        entityName = prod.name;
      }
    }

    const auditLogId = await recordAuditLog(context.db, context.user, {
      entityType: 'publish',
      entityId,
      entityName,
      action: 'publish',
      summary: input.note?.trim() || `Published catalog changes for "${entityName}"`,
    });

    let revalidated = false;
    const revalidateUrl = process.env.STOREFRONT_REVALIDATE_URL;
    if (revalidateUrl) {
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (process.env.REVALIDATE_SECRET) {
          headers['x-revalidate-secret'] = process.env.REVALIDATE_SECRET;
        }
        const res = await fetch(revalidateUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({ productId: input.productId ?? null }),
        });
        revalidated = res.ok;
      } catch {
        revalidated = false;
      }
    }

    return {
      publishedAt: new Date().toISOString(),
      revalidated,
      auditLogId,
    };
  });

export const adminCatalog = {
  getOverview,
  getProductDetail,
  upsertCategory,
  upsertProduct,
  upsertPricingRule,
  upsertTemplate,
  previewQuote,
  publishChanges,
};
