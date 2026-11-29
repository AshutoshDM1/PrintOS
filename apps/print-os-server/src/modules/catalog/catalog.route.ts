import {
  catalogProductDetailSchema,
  getCategoryInputSchema,
  getCategoryOutputSchema,
  getProductInputSchema,
  listCategoriesOutputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, asc, eq, inArray, ne } from 'drizzle-orm';
import {
  catalogCategory,
  catalogProduct,
  catalogProductOptionGroup,
  catalogProductOptionValue,
} from '../../db/schema.js';
import { base } from '../../orpc.js';

const listCategories = base
  .meta(
    openapi({
      method: 'GET',
      path: '/catalog/categories',
      tags: ['Catalog'],
      summary: 'List print divisions',
      description: 'Publicly lists all storefront print categories in display order.',
    }),
  )
  .output(listCategoriesOutputSchema)
  .handler(async ({ context }) => {
    const items = await context.db
      .select({
        id: catalogCategory.id,
        slug: catalogCategory.slug,
        name: catalogCategory.name,
        tagline: catalogCategory.tagline,
        description: catalogCategory.description,
        specs: catalogCategory.specs,
        status: catalogCategory.status,
        sortOrder: catalogCategory.sortOrder,
      })
      .from(catalogCategory)
      .orderBy(asc(catalogCategory.sortOrder));

    return { items };
  });

const getCategoryWithProducts = base
  .meta(
    openapi({
      method: 'GET',
      path: '/catalog/categories/{categorySlug}',
      tags: ['Catalog'],
      summary: 'Get category and its products',
      description: 'Returns a single category by slug along with non-archived products.',
    }),
  )
  .input(getCategoryInputSchema)
  .output(getCategoryOutputSchema)
  .handler(async ({ context, input }) => {
    const [category] = await context.db
      .select({
        id: catalogCategory.id,
        slug: catalogCategory.slug,
        name: catalogCategory.name,
        tagline: catalogCategory.tagline,
        description: catalogCategory.description,
        specs: catalogCategory.specs,
        status: catalogCategory.status,
        sortOrder: catalogCategory.sortOrder,
      })
      .from(catalogCategory)
      .where(eq(catalogCategory.slug, input.categorySlug))
      .limit(1);

    if (!category) {
      throw new ORPCError('NOT_FOUND', {
        message: `Category "${input.categorySlug}" was not found.`,
      });
    }

    const products = await context.db
      .select({
        id: catalogProduct.id,
        categoryId: catalogProduct.categoryId,
        slug: catalogProduct.slug,
        name: catalogProduct.name,
        tagline: catalogProduct.tagline,
        description: catalogProduct.description,
        status: catalogProduct.status,
        isSampleData: catalogProduct.isSampleData,
        minQuantity: catalogProduct.minQuantity,
        maxQuantity: catalogProduct.maxQuantity,
      })
      .from(catalogProduct)
      .where(
        and(eq(catalogProduct.categoryId, category.id), ne(catalogProduct.status, 'archived')),
      );

    return {
      category,
      products: products.map((product) => ({
        ...product,
        categorySlug: category.slug,
      })),
    };
  });

const getProductBySlug = base
  .meta(
    openapi({
      method: 'GET',
      path: '/catalog/categories/{categorySlug}/products/{productSlug}',
      tags: ['Catalog'],
      summary: 'Get product details and options',
      description:
        'Returns a product and its ordered option groups/values by category and product slug.',
    }),
  )
  .input(getProductInputSchema)
  .output(catalogProductDetailSchema)
  .handler(async ({ context, input }) => {
    const [category] = await context.db
      .select({
        id: catalogCategory.id,
        slug: catalogCategory.slug,
      })
      .from(catalogCategory)
      .where(eq(catalogCategory.slug, input.categorySlug))
      .limit(1);

    if (!category) {
      throw new ORPCError('NOT_FOUND', {
        message: `Category "${input.categorySlug}" was not found.`,
      });
    }

    const [product] = await context.db
      .select()
      .from(catalogProduct)
      .where(
        and(
          eq(catalogProduct.categoryId, category.id),
          eq(catalogProduct.slug, input.productSlug),
          ne(catalogProduct.status, 'archived'),
        ),
      )
      .limit(1);

    if (!product) {
      throw new ORPCError('NOT_FOUND', {
        message: `Product "${input.productSlug}" was not found in "${input.categorySlug}".`,
      });
    }

    const groups = await context.db
      .select()
      .from(catalogProductOptionGroup)
      .where(eq(catalogProductOptionGroup.productId, product.id))
      .orderBy(asc(catalogProductOptionGroup.sortOrder));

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
    for (const value of values) {
      const existing = valuesByGroup.get(value.groupId) ?? [];
      existing.push(value);
      valuesByGroup.set(value.groupId, existing);
    }

    return {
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
      constraintsNote: product.constraintsNote,
      optionGroups: groups.map((group) => ({
        id: group.id,
        key: group.key,
        label: group.label,
        description: group.description,
        required: group.required,
        sortOrder: group.sortOrder,
        values: (valuesByGroup.get(group.id) ?? []).map((v) => ({
          id: v.id,
          value: v.value,
          label: v.label,
          isDefault: v.isDefault,
          sortOrder: v.sortOrder,
        })),
      })),
    };
  });

export const catalog = {
  listCategories,
  getCategoryWithProducts,
  getProductBySlug,
};
