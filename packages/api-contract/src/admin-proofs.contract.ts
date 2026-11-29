import { oc } from '@orpc/contract';
import * as z from 'zod';
import { ALLOWED_ARTWORK_MIME_TYPES, draftOrderSchema } from './draft.contract.js';

export const MAX_PROOF_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const adminUploadProofInputSchema = z.object({
  draftId: z.string().trim().min(1, 'Draft ID is required'),
  fileName: z.string().trim().min(1, 'File name is required').max(255),
  mimeType: z.enum(ALLOWED_ARTWORK_MIME_TYPES, {
    message: 'Unsupported proof format. Allowed: PNG, JPG, WebP, SVG, or PDF.',
  }),
  sizeBytes: z
    .number()
    .int()
    .positive('Proof file cannot be empty')
    .max(MAX_PROOF_SIZE_BYTES, 'Proof file exceeds the 15 MB maximum size limit.'),
  contentBase64: z.string().min(1, 'Proof file content is required'),
  previewNote: z.string().trim().max(1000).optional(),
});

export const adminProofSignedUrlInputSchema = z.object({
  draftId: z.string().trim().min(1, 'Draft ID is required'),
  proofVersionId: z.string().trim().min(1, 'Proof version ID is required'),
});

export const adminProofSignedUrlOutputSchema = z.object({
  url: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
});

export const adminProofsContract = {
  uploadAndPublish: oc.input(adminUploadProofInputSchema).output(draftOrderSchema),
  getProofSignedUrl: oc
    .input(adminProofSignedUrlInputSchema)
    .output(adminProofSignedUrlOutputSchema),
};

export type AdminUploadProofInput = z.infer<typeof adminUploadProofInputSchema>;
export type AdminProofSignedUrlInput = z.infer<typeof adminProofSignedUrlInputSchema>;
export type AdminProofSignedUrlOutput = z.infer<typeof adminProofSignedUrlOutputSchema>;
