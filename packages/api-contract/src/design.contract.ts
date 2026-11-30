import { oc } from '@orpc/contract';
import * as z from 'zod';

export const legacyDesignJsonSchema = z.object({
  backgroundColor: z.string(),
  text: z.string(),
  textColor: z.string(),
  fontSize: z.number().int().min(10).max(160),
  textX: z.number().min(0).max(100),
  textY: z.number().min(0).max(100),
  orientation: z.enum(['portrait', 'landscape']).default('portrait'),
  logoDataUrl: z.string().nullable().optional(),
  logoScale: z.number().min(10).max(90).optional(),
});

export const fabricDesignJsonSchema = z.object({
  version: z.literal(2),
  width: z.number().positive(),
  height: z.number().positive(),
  orientation: z.enum(['portrait', 'landscape']).default('portrait'),
  thumbnailDataUrl: z.string().nullable().optional(),
  fabricJson: z.record(z.string(), z.unknown()),
});

export const designJsonSchema = z.union([fabricDesignJsonSchema, legacyDesignJsonSchema]);

export const savedDesignSchema = z.object({
  id: z.string(),
  userId: z.string(),
  productId: z.string(),
  name: z.string(),
  designJson: designJsonSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const saveDesignInputSchema = z.object({
  id: z.string().optional(),
  productId: z.string().trim().min(1, 'Product ID is required'),
  name: z.string().trim().min(1, 'Design name is required').max(120),
  designJson: designJsonSchema,
});

export const designIdInputSchema = z.object({
  designId: z.string().trim().min(1, 'Design ID is required'),
});

export const listDesignsOutputSchema = z.object({
  items: z.array(savedDesignSchema),
});

export const designContract = {
  save: oc.input(saveDesignInputSchema).output(savedDesignSchema),
  list: oc.output(listDesignsOutputSchema),
  getById: oc.input(designIdInputSchema).output(savedDesignSchema),
  delete: oc.input(designIdInputSchema).output(z.object({ deleted: z.boolean() })),
};

export type LegacyDesignJsonDTO = z.infer<typeof legacyDesignJsonSchema>;
export type FabricDesignJsonDTO = z.infer<typeof fabricDesignJsonSchema>;
export type DesignJsonDTO = z.infer<typeof designJsonSchema>;
export type SavedDesignDTO = z.infer<typeof savedDesignSchema>;
export type SaveDesignInput = z.infer<typeof saveDesignInputSchema>;
