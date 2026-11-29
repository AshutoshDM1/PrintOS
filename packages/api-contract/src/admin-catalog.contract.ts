import { oc } from '@orpc/contract';
import * as z from 'zod';
import {
  catalogCategorySchema,
  catalogProductDetailSchema,
  catalogProductSummarySchema,
  categoryStatusSchema,
  productStatusSchema,
} from './catalog.contract.js';
import { quoteBreakdownSchema, selectedOptionSnapshotSchema } from './quote.contract.js';

export const pricingAdjustmentTypeSchema = z.enum(['fixed', 'multiplier']);

export const pricingOptionAdjustmentSchema = z.object({
  groupKey: z.string().trim().min(1, 'Option group key is required'),
  optionValue: z.string().trim().min(1, 'Option value is required'),
  type: pricingAdjustmentTypeSchema,
  amount: z.number().finite('Adjustment amount must be finite'),
});

export const pricingQuantityBreakSchema = z.object({
  minQuantity: z.number().int().positive('Min quantity must be positive'),
  discountPercent: z.number().min(0).max(90, 'Discount must be between 0% and 90%'),
  label: z.string().trim().min(1, 'Label is required').max(120),
});

export const catalogPricingRuleSchema = z.object({
  id: z.string(),
  productId: z.string(),
  version: z.number().int().positive(),
  currency: z.string().trim().min(3).max(6),
  taxRate: z.number().min(0).max(1),
  baseUnitPrice: z.number().nonnegative(),
  optionAdjustments: z.array(pricingOptionAdjustmentSchema),
  quantityBreaks: z.array(pricingQuantityBreakSchema),
  isSamplePricing: z.boolean(),
  updatedAt: z.string(),
});

export const templatePlaceholderRuleSchema = z.object({
  key: z.string().trim().min(1, 'Placeholder key is required').max(64),
  label: z.string().trim().min(1, 'Placeholder label is required').max(120),
  xMm: z.number().min(0),
  yMm: z.number().min(0),
  widthMm: z.number().positive(),
  heightMm: z.number().positive(),
  shrinkToFit: z.boolean().default(true),
  minFontPt: z.number().positive(),
  maxFontPt: z.number().positive(),
  letterSpacing: z.number().min(-10).max(50).default(0),
});

export const catalogProductTemplateSchema = z.object({
  id: z.string(),
  productId: z.string(),
  productFamily: z.string().trim().min(1).max(64),
  printAreaWidthMm: z.number().positive(),
  printAreaHeightMm: z.number().positive(),
  bleedMm: z.number().min(0).max(50),
  safeMarginMm: z.number().min(0).max(50),
  minDpi: z.number().int().min(72).max(2400),
  colorProfile: z.string().trim().min(1).max(80),
  supportedFonts: z.array(z.string().trim().min(1)),
  outputNamingPattern: z.string().trim().min(1).max(160),
  allowVariableData: z.boolean(),
  placeholders: z.array(templatePlaceholderRuleSchema),
  editorNotes: z.string().nullable(),
  updatedAt: z.string(),
});

export const catalogAuditEntityTypeSchema = z.enum([
  'category',
  'product',
  'pricing_rule',
  'template',
  'publish',
]);

export const catalogAuditLogSchema = z.object({
  id: z.string(),
  entityType: catalogAuditEntityTypeSchema,
  entityId: z.string(),
  entityName: z.string(),
  action: z.string(),
  summary: z.string(),
  actorUserId: z.string(),
  actorEmail: z.string(),
  actorName: z.string(),
  createdAt: z.string(),
});

export const adminCatalogOverviewSchema = z.object({
  categories: z.array(catalogCategorySchema),
  products: z.array(catalogProductSummarySchema),
  recentAuditLogs: z.array(catalogAuditLogSchema),
});

export const adminProductIdInputSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
});

export const adminProductEditorDetailSchema = z.object({
  product: catalogProductDetailSchema,
  category: catalogCategorySchema,
  pricingRule: catalogPricingRuleSchema.nullable(),
  template: catalogProductTemplateSchema.nullable(),
  auditLogs: z.array(catalogAuditLogSchema),
});

export const upsertCategoryInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(200),
  description: z.string().trim().min(5).max(2000),
  specs: z.string().trim().min(2).max(200),
  status: categoryStatusSchema,
  sortOrder: z.number().int().min(0).default(0),
  confirmActivateRestricted: z.boolean().optional().default(false),
});

export const optionValueInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  value: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Option value must be lowercase alphanumeric/hyphen'),
  label: z.string().trim().min(1).max(120),
  isDefault: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const optionGroupInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  key: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-z0-9_]+$/, 'Option key must be lowercase alphanumeric/underscore'),
  label: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).nullable().optional(),
  required: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
  values: z.array(optionValueInputSchema).min(1, 'Each option group must have at least one value'),
});

export const upsertProductInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  categoryId: z.string().trim().min(1, 'Category ID is required'),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  name: z.string().trim().min(2).max(140),
  tagline: z.string().trim().min(2).max(200),
  description: z.string().trim().min(5).max(4000),
  status: productStatusSchema,
  isSampleData: z.boolean().default(true),
  minQuantity: z.number().int().positive(),
  maxQuantity: z.number().int().positive(),
  constraintsNote: z.string().trim().max(500).nullable().optional(),
  optionGroups: z.array(optionGroupInputSchema),
});

export const upsertPricingRuleInputSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  currency: z.string().trim().min(3).max(6).default('INR'),
  taxRate: z.number().min(0).max(1).default(0.18),
  baseUnitPrice: z.number().nonnegative(),
  optionAdjustments: z.array(pricingOptionAdjustmentSchema),
  quantityBreaks: z.array(pricingQuantityBreakSchema),
  isSamplePricing: z.boolean().default(true),
});

export const upsertTemplateInputSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  productFamily: z.string().trim().min(1).max(64),
  printAreaWidthMm: z.number().positive(),
  printAreaHeightMm: z.number().positive(),
  bleedMm: z.number().min(0).max(50).default(3),
  safeMarginMm: z.number().min(0).max(50).default(3),
  minDpi: z.number().int().min(72).max(2400).default(300),
  colorProfile: z.string().trim().min(1).max(80).default('CMYK_ISO_COATED_V2'),
  supportedFonts: z.array(z.string().trim().min(1)).default(['Helvetica', 'Helvetica-Bold']),
  outputNamingPattern: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .default('{orderNumber}_{productSlug}_v{proofVersion}'),
  allowVariableData: z.boolean().default(false),
  placeholders: z.array(templatePlaceholderRuleSchema),
  editorNotes: z.string().trim().max(1000).nullable().optional(),
});

export const previewProductQuoteInputSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  quantity: z.coerce.number().int().positive(),
  selectedOptions: z.record(z.string().trim().min(1), z.string().trim().min(1)),
  draftPricingRule: upsertPricingRuleInputSchema.omit({ productId: true }).optional(),
});

export const previewProductQuoteOutputSchema = z.object({
  valid: z.boolean(),
  selectedOptions: z.array(selectedOptionSnapshotSchema),
  breakdown: quoteBreakdownSchema,
  warnings: z.array(z.string()),
});

export const publishCatalogChangesInputSchema = z.object({
  productId: z.string().trim().min(1).optional(),
  note: z.string().trim().max(500).optional(),
});

export const publishCatalogChangesOutputSchema = z.object({
  publishedAt: z.string(),
  revalidated: z.boolean(),
  auditLogId: z.string(),
});

export const adminCatalogContract = {
  getOverview: oc.output(adminCatalogOverviewSchema),
  getProductDetail: oc.input(adminProductIdInputSchema).output(adminProductEditorDetailSchema),
  upsertCategory: oc.input(upsertCategoryInputSchema).output(catalogCategorySchema),
  upsertProduct: oc.input(upsertProductInputSchema).output(catalogProductDetailSchema),
  upsertPricingRule: oc.input(upsertPricingRuleInputSchema).output(catalogPricingRuleSchema),
  upsertTemplate: oc.input(upsertTemplateInputSchema).output(catalogProductTemplateSchema),
  previewQuote: oc.input(previewProductQuoteInputSchema).output(previewProductQuoteOutputSchema),
  publishChanges: oc
    .input(publishCatalogChangesInputSchema)
    .output(publishCatalogChangesOutputSchema),
};

export type PricingAdjustmentType = z.infer<typeof pricingAdjustmentTypeSchema>;
export type PricingOptionAdjustmentDTO = z.infer<typeof pricingOptionAdjustmentSchema>;
export type PricingQuantityBreakDTO = z.infer<typeof pricingQuantityBreakSchema>;
export type CatalogPricingRuleDTO = z.infer<typeof catalogPricingRuleSchema>;
export type TemplatePlaceholderRuleDTO = z.infer<typeof templatePlaceholderRuleSchema>;
export type CatalogProductTemplateDTO = z.infer<typeof catalogProductTemplateSchema>;
export type CatalogAuditEntityType = z.infer<typeof catalogAuditEntityTypeSchema>;
export type CatalogAuditLogDTO = z.infer<typeof catalogAuditLogSchema>;
export type AdminCatalogOverviewDTO = z.infer<typeof adminCatalogOverviewSchema>;
export type AdminProductEditorDetailDTO = z.infer<typeof adminProductEditorDetailSchema>;
export type UpsertCategoryInput = z.infer<typeof upsertCategoryInputSchema>;
export type UpsertProductInput = z.infer<typeof upsertProductInputSchema>;
export type UpsertPricingRuleInput = z.infer<typeof upsertPricingRuleInputSchema>;
export type UpsertTemplateInput = z.infer<typeof upsertTemplateInputSchema>;
export type PreviewProductQuoteInput = z.infer<typeof previewProductQuoteInputSchema>;
export type PreviewProductQuoteOutput = z.infer<typeof previewProductQuoteOutputSchema>;
export type PublishCatalogChangesInput = z.infer<typeof publishCatalogChangesInputSchema>;
export type PublishCatalogChangesOutput = z.infer<typeof publishCatalogChangesOutputSchema>;
