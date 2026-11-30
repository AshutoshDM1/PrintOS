import { oc } from '@orpc/contract';
import * as z from 'zod';
import { quoteBreakdownSchema, selectedOptionSnapshotSchema } from './quote.contract.js';

export const ALLOWED_ARTWORK_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
  'application/postscript',
  'application/illustrator',
] as const;

export const MAX_ARTWORK_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB (sample limit pending confirmation)

export const artworkUploadInputSchema = z.object({
  fileName: z.string().trim().min(1, 'File name is required').max(255),
  mimeType: z.enum(ALLOWED_ARTWORK_MIME_TYPES, {
    message: 'Unsupported file format. Allowed: PNG, JPG, WebP, SVG, PDF, or AI.',
  }),
  sizeBytes: z
    .number()
    .int()
    .positive('File cannot be empty')
    .max(MAX_ARTWORK_SIZE_BYTES, 'File exceeds the 10 MB maximum size limit.'),
  contentBase64: z.string().min(1, 'File content is required'),
});

export const artworkUploadSchema = z.object({
  artworkId: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().positive(),
  createdAt: z.string(),
});

export const createDraftOrderInputSchema = z.object({
  quoteId: z.string().trim().min(1, 'Quote ID is required'),
  artworkId: z.string().trim().min(1, 'Artwork ID is required'),
});

export const proofVersionStatusSchema = z.enum([
  'pending',
  'ready',
  'approved',
  'changes_requested',
  'superseded',
]);

export const draftOrderStatusSchema = z.enum([
  'pending_proof',
  'proof_ready',
  'changes_requested',
  'proof_approved',
  'paid',
  'cancelled',
]);

export const proofVersionSchema = z.object({
  id: z.string(),
  draftOrderId: z.string(),
  versionNumber: z.number().int().positive(),
  status: proofVersionStatusSchema,
  previewNote: z.string().nullable(),
  hasProofFile: z.boolean(),
  fileName: z.string().nullable().optional(),
  mimeType: z.string().nullable().optional(),
  sizeBytes: z.number().int().positive().nullable().optional(),
  actedByUserId: z.string().nullable(),
  actedAt: z.string().nullable(),
  changeRequestNote: z.string().nullable(),
  createdAt: z.string(),
});

export const draftOrderSchema = z.object({
  id: z.string(),
  quoteId: z.string(),
  artworkId: z.string(),
  artworkFileName: z.string(),
  artworkMimeType: z.string(),
  artworkSizeBytes: z.number().int().positive(),
  productId: z.string(),
  categorySlug: z.string(),
  productSlug: z.string(),
  productName: z.string(),
  quantity: z.number().int().positive(),
  selectedOptions: z.array(selectedOptionSnapshotSchema),
  breakdown: quoteBreakdownSchema,
  status: draftOrderStatusSchema,
  latestProof: proofVersionSchema.nullable(),
  proofHistory: z.array(proofVersionSchema),
  checkoutAllowed: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const draftIdInputSchema = z.object({
  draftId: z.string().trim().min(1, 'Draft ID is required'),
});

export const draftProofSignedUrlInputSchema = z.object({
  draftId: z.string().trim().min(1, 'Draft ID is required'),
  proofVersionId: z.string().trim().min(1, 'Proof version ID is required'),
});

export const signedFileUrlOutputSchema = z.object({
  url: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
});

export const approveProofInputSchema = z.object({
  draftId: z.string().trim().min(1, 'Draft ID is required'),
  proofVersionId: z.string().trim().min(1, 'Proof version ID is required'),
});

export const requestProofChangesInputSchema = z.object({
  draftId: z.string().trim().min(1, 'Draft ID is required'),
  proofVersionId: z.string().trim().min(1, 'Proof version ID is required'),
  note: z
    .string()
    .trim()
    .min(5, 'Please describe the requested changes (at least 5 characters).')
    .max(1000, 'Change request note cannot exceed 1,000 characters.'),
});

export const listDraftsOutputSchema = z.object({
  items: z.array(draftOrderSchema),
});

export const draftContract = {
  uploadArtwork: oc.input(artworkUploadInputSchema).output(artworkUploadSchema),
  createDraft: oc.input(createDraftOrderInputSchema).output(draftOrderSchema),
  listDrafts: oc.output(listDraftsOutputSchema),
  getDraft: oc.input(draftIdInputSchema).output(draftOrderSchema),
  getArtworkSignedUrl: oc.input(draftIdInputSchema).output(signedFileUrlOutputSchema),
  getProofSignedUrl: oc.input(draftProofSignedUrlInputSchema).output(signedFileUrlOutputSchema),
  approveProof: oc.input(approveProofInputSchema).output(draftOrderSchema),
  requestProofChanges: oc.input(requestProofChangesInputSchema).output(draftOrderSchema),
};

export type ArtworkUploadInput = z.infer<typeof artworkUploadInputSchema>;
export type ArtworkUploadDTO = z.infer<typeof artworkUploadSchema>;
export type CreateDraftOrderInput = z.infer<typeof createDraftOrderInputSchema>;
export type ProofVersionStatus = z.infer<typeof proofVersionStatusSchema>;
export type DraftOrderStatus = z.infer<typeof draftOrderStatusSchema>;
export type ProofVersionDTO = z.infer<typeof proofVersionSchema>;
export type DraftOrderDTO = z.infer<typeof draftOrderSchema>;
export type ListDraftsOutput = z.infer<typeof listDraftsOutputSchema>;
export type ApproveProofInput = z.infer<typeof approveProofInputSchema>;
export type RequestProofChangesInput = z.infer<typeof requestProofChangesInputSchema>;
