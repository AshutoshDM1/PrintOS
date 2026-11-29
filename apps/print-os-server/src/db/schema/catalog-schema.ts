import type {
  CatalogAuditEntityType,
  PricingOptionAdjustmentDTO,
  PricingQuantityBreakDTO,
  TemplatePlaceholderRuleDTO,
} from '@print-os/api-contract';
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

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

export const catalogPricingRule = pgTable('catalog_pricing_rules', {
  id: text('id').primaryKey(),
  productId: text('product_id')
    .notNull()
    .unique()
    .references(() => catalogProduct.id, { onDelete: 'cascade' }),
  version: integer('version').default(1).notNull(),
  currency: text('currency').default('INR').notNull(),
  taxRate: doublePrecision('tax_rate').default(0.18).notNull(),
  baseUnitPrice: doublePrecision('base_unit_price').notNull(),
  optionAdjustments: jsonb('option_adjustments').$type<PricingOptionAdjustmentDTO[]>().notNull(),
  quantityBreaks: jsonb('quantity_breaks').$type<PricingQuantityBreakDTO[]>().notNull(),
  isSamplePricing: boolean('is_sample_pricing').default(true).notNull(),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const catalogProductTemplate = pgTable('catalog_product_templates', {
  id: text('id').primaryKey(),
  productId: text('product_id')
    .notNull()
    .unique()
    .references(() => catalogProduct.id, { onDelete: 'cascade' }),
  productFamily: text('product_family').notNull(),
  printAreaWidthMm: doublePrecision('print_area_width_mm').notNull(),
  printAreaHeightMm: doublePrecision('print_area_height_mm').notNull(),
  bleedMm: doublePrecision('bleed_mm').default(3).notNull(),
  safeMarginMm: doublePrecision('safe_margin_mm').default(3).notNull(),
  minDpi: integer('min_dpi').default(300).notNull(),
  colorProfile: text('color_profile').default('CMYK_ISO_COATED_V2').notNull(),
  supportedFonts: jsonb('supported_fonts')
    .$type<string[]>()
    .default(['Helvetica', 'Helvetica-Bold'])
    .notNull(),
  outputNamingPattern: text('output_naming_pattern')
    .default('{orderNumber}_{productSlug}_v{proofVersion}')
    .notNull(),
  allowVariableData: boolean('allow_variable_data').default(false).notNull(),
  placeholders: jsonb('placeholders').$type<TemplatePlaceholderRuleDTO[]>().notNull(),
  editorNotes: text('editor_notes'),
  updatedBy: uuid('updated_by'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const catalogAuditLog = pgTable(
  'catalog_audit_logs',
  {
    id: text('id').primaryKey(),
    entityType: text('entity_type').$type<CatalogAuditEntityType>().notNull(),
    entityId: text('entity_id').notNull(),
    entityName: text('entity_name').notNull(),
    action: text('action').notNull(),
    summary: text('summary').notNull(),
    actorUserId: uuid('actor_user_id').notNull(),
    actorEmail: text('actor_email').notNull(),
    actorName: text('actor_name').notNull(),
    changes: jsonb('changes').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('catalog_audit_logs_entity_idx').on(table.entityType, table.entityId),
    index('catalog_audit_logs_createdAt_idx').on(table.createdAt),
  ],
);
