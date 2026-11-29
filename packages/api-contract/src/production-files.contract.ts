import { oc } from '@orpc/contract';
import * as z from 'zod';
import { orderIdInputSchema } from './order.contract.js';

export const productionOutputFormatSchema = z.enum(['pdf', 'png', 'both']);
export const productionJobStatusSchema = z.enum(['queued', 'processing', 'completed', 'failed']);

export const generateProductionFilesInputSchema = z.object({
  orderId: z.string().trim().min(1, 'Order ID is required'),
  outputFormat: productionOutputFormatSchema.default('both'),
  variableDataCsv: z
    .string()
    .max(2 * 1024 * 1024, 'CSV cannot exceed 2 MB')
    .optional(),
});

export const productionArtifactSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  orderId: z.string(),
  proofVersionId: z.string(),
  rowIndex: z.number().int().positive().nullable(),
  fileName: z.string(),
  format: z.enum(['pdf', 'png']),
  mimeType: z.string(),
  sizeBytes: z.number().int().positive(),
  widthMm: z.number().positive(),
  heightMm: z.number().positive(),
  bleedMm: z.number().nonnegative(),
  dpi: z.number().int().positive(),
  createdAt: z.string(),
});

export const productionJobSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  draftOrderId: z.string(),
  approvedProofVersionId: z.string(),
  approvedProofVersionNumber: z.number().int().positive(),
  status: productionJobStatusSchema,
  outputFormat: productionOutputFormatSchema,
  hasVariableData: z.boolean(),
  variableDataRowCount: z.number().int().nonnegative(),
  errorMessage: z.string().nullable(),
  startedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  artifacts: z.array(productionArtifactSchema),
});

export const productionWorkspaceOutputSchema = z.object({
  orderId: z.string(),
  orderNumber: z.string(),
  productId: z.string(),
  productName: z.string(),
  hasConfirmedSpec: z.boolean(),
  specBlockerReason: z.string().nullable(),
  allowVariableData: z.boolean(),
  latestProofVersionNumber: z.number().int().positive().nullable(),
  latestProofStatus: z.string().nullable(),
  downloadsUnlocked: z.boolean(),
  downloadLockReason: z.string().nullable(),
  jobs: z.array(productionJobSchema),
});

export const productionArtifactIdInputSchema = z.object({
  orderId: z.string().trim().min(1, 'Order ID is required'),
  artifactId: z.string().trim().min(1, 'Artifact ID is required'),
});

export const productionArtifactSignedUrlOutputSchema = z.object({
  url: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
});

export const productionFilesContract = {
  getWorkspace: oc.input(orderIdInputSchema).output(productionWorkspaceOutputSchema),
  generate: oc.input(generateProductionFilesInputSchema).output(productionJobSchema),
  getArtifactSignedUrl: oc
    .input(productionArtifactIdInputSchema)
    .output(productionArtifactSignedUrlOutputSchema),
};

export type ProductionOutputFormat = z.infer<typeof productionOutputFormatSchema>;
export type ProductionJobStatus = z.infer<typeof productionJobStatusSchema>;
export type GenerateProductionFilesInput = z.infer<typeof generateProductionFilesInputSchema>;
export type ProductionArtifactDTO = z.infer<typeof productionArtifactSchema>;
export type ProductionJobDTO = z.infer<typeof productionJobSchema>;
export type ProductionWorkspaceOutput = z.infer<typeof productionWorkspaceOutputSchema>;
export type ProductionArtifactSignedUrlOutput = z.infer<
  typeof productionArtifactSignedUrlOutputSchema
>;
