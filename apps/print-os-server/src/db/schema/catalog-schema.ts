import { boolean, index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const catalogCategory = pgTable(
  'catalog_categories',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    tagline: text('tagline').notNull(),
    description: text('description').notNull(),
    specs: text('specs').notNull(),
    status: text('status').$type<'active' | 'coming_soon'>().default('coming_soon').notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index('catalog_categories_sortOrder_idx').on(table.sortOrder)],
);

export const catalogProduct = pgTable(
  'catalog_products',
  {
    id: text('id').primaryKey(),
    categoryId: text('category_id')
      .notNull()
      .references(() => catalogCategory.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    tagline: text('tagline').notNull(),
    description: text('description').notNull(),
    status: text('status')
      .$type<'active' | 'coming_soon' | 'archived'>()
      .default('active')
      .notNull(),
    isSampleData: boolean('is_sample_data').default(true).notNull(),
    minQuantity: integer('min_quantity').default(25).notNull(),
    maxQuantity: integer('max_quantity').default(5000).notNull(),
    constraintsNote: text('constraints_note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index('catalog_products_categoryId_idx').on(table.categoryId)],
);

export const catalogProductOptionGroup = pgTable(
  'catalog_product_option_groups',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => catalogProduct.id, { onDelete: 'cascade' }),
    key: text('key').notNull(),
    label: text('label').notNull(),
    description: text('description'),
    required: boolean('required').default(true).notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
  },
  (table) => [index('catalog_option_groups_productId_idx').on(table.productId)],
);

export const catalogProductOptionValue = pgTable(
  'catalog_product_option_values',
  {
    id: text('id').primaryKey(),
    groupId: text('group_id')
      .notNull()
      .references(() => catalogProductOptionGroup.id, { onDelete: 'cascade' }),
    value: text('value').notNull(),
    label: text('label').notNull(),
    isDefault: boolean('is_default').default(false).notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
  },
  (table) => [index('catalog_option_values_groupId_idx').on(table.groupId)],
);
