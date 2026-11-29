import { randomUUID } from 'node:crypto';
import {
  ALLOWED_ARTWORK_MIME_TYPES,
  approveProofInputSchema,
  artworkUploadInputSchema,
  artworkUploadSchema,
  createDraftOrderInputSchema,
  type DraftOrderDTO,
  draftIdInputSchema,
  draftOrderSchema,
  draftProofSignedUrlInputSchema,
  listDraftsOutputSchema,
  MAX_ARTWORK_SIZE_BYTES,
  requestProofChangesInputSchema,
  signedFileUrlOutputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, desc, eq, ne } from 'drizzle-orm';
import type { Database } from '../../db/index.js';
import {
  artworkUpload,
  customerProfile,
  draftOrder,
  proofVersion,
  quoteSnapshot,
} from '../../db/schema.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import { authedBase } from '../../orpc.js';

const PRIVATE_ARTWORK_BUCKET = 'printos-artwork-private';

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'artwork';
}

function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  switch (mimeType) {
    case 'image/png':
      return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/webp':
      return (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'application/pdf':
      return buffer.subarray(0, 4).toString('ascii') === '%PDF';
    case 'image/svg+xml': {
      const head = buffer.subarray(0, 512).toString('utf8').toLowerCase();
      return head.includes('<svg') && !head.includes('<script');
    }
    default:
      return false;
  }
}

async function ensurePrivateBucket() {
  const { data: buckets } = await supabaseAdmin.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === PRIVATE_ARTWORK_BUCKET);
  if (!exists) {
    await supabaseAdmin.storage.createBucket(PRIVATE_ARTWORK_BUCKET, {
      public: false,
      fileSizeLimit: MAX_ARTWORK_SIZE_BYTES,
      allowedMimeTypes: [...ALLOWED_ARTWORK_MIME_TYPES],
    });
  }
}

async function loadOwnedDraft(
  database: Database,
  draftId: string,
  userId: string,
): Promise<DraftOrderDTO> {
  const [draft] = await database
    .select()
    .from(draftOrder)
    .where(and(eq(draftOrder.id, draftId), eq(draftOrder.userId, userId)))
    .limit(1);

  if (!draft) {
    throw new ORPCError('NOT_FOUND', {
      message: `Draft order "${draftId}" was not found.`,
    });
  }

  const [artwork] = await database
    .select()
    .from(artworkUpload)
    .where(and(eq(artworkUpload.id, draft.artworkId), eq(artworkUpload.userId, userId)))
    .limit(1);

  if (!artwork) {
    throw new ORPCError('NOT_FOUND', {
      message: 'Associated artwork upload could not be found.',
    });
  }

  const proofs = await database
    .select()
    .from(proofVersion)
    .where(eq(proofVersion.draftOrderId, draft.id))
    .orderBy(desc(proofVersion.versionNumber));

  const formattedProofs = proofs.map((p) => ({
    id: p.id,
    draftOrderId: p.draftOrderId,
    versionNumber: p.versionNumber,
    status: p.status,
    previewNote: p.previewNote,
    hasProofFile: Boolean(p.storagePath),
    fileName: p.fileName ?? null,
    mimeType: p.mimeType ?? null,
    sizeBytes: p.sizeBytes ?? null,
    actedByUserId: p.actedByUserId,
    actedAt: p.actedAt ? p.actedAt.toISOString() : null,
    changeRequestNote: p.changeRequestNote,
    createdAt: p.createdAt.toISOString(),
  }));

  const latestProof = formattedProofs[0] ?? null;

  return {
    id: draft.id,
    quoteId: draft.quoteId,
    artworkId: draft.artworkId,
    artworkFileName: artwork.fileName,
    artworkMimeType: artwork.mimeType,
    artworkSizeBytes: artwork.sizeBytes,
    productId: draft.productId,
    categorySlug: draft.categorySlug,
    productSlug: draft.productSlug,
    productName: draft.productName,
    quantity: draft.quantity,
    selectedOptions: draft.selectedOptions,
    breakdown: draft.breakdown,
    status: draft.status,
    latestProof,
    proofHistory: formattedProofs,
    checkoutAllowed: latestProof?.status === 'approved' && latestProof.hasProofFile,
    createdAt: draft.createdAt.toISOString(),
    updatedAt: draft.updatedAt.toISOString(),
  };
}

const uploadArtwork = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/drafts/artwork',
      tags: ['Drafts'],
      summary: 'Upload customer artwork to private storage',
      description:
        'Validates artwork format and size, stores privately, and returns an opaque reference.',
    }),
  )
  .input(artworkUploadInputSchema)
  .output(artworkUploadSchema)
  .handler(async ({ context, input }) => {
    const cleanBase64 = input.contentBase64.includes(',')
      ? input.contentBase64.slice(input.contentBase64.indexOf(',') + 1)
      : input.contentBase64;
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.length === 0 || buffer.length > MAX_ARTWORK_SIZE_BYTES) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Uploaded artwork is empty or exceeds the 10 MB limit.',
      });
    }

    if (!verifyMagicBytes(buffer, input.mimeType)) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Artwork file signature does not match the declared file type.',
      });
    }

    const artworkId = `art_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
    const safeName = sanitizeFileName(input.fileName);
    const storagePath = `${context.user.id}/${artworkId}/${safeName}`;

    await ensurePrivateBucket();
    const { error: uploadError } = await supabaseAdmin.storage
      .from(PRIVATE_ARTWORK_BUCKET)
      .upload(storagePath, buffer, {
        contentType: input.mimeType,
        upsert: false,
      });

    if (uploadError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Failed to store artwork privately: ${uploadError.message}`,
      });
    }

    const now = new Date();
    await context.db.insert(artworkUpload).values({
      id: artworkId,
      userId: context.user.id,
      fileName: safeName,
      mimeType: input.mimeType,
      sizeBytes: buffer.length,
      storageBucket: PRIVATE_ARTWORK_BUCKET,
      storagePath,
      createdAt: now,
    });

    return {
      artworkId,
      fileName: safeName,
      mimeType: input.mimeType,
      sizeBytes: buffer.length,
      createdAt: now.toISOString(),
    };
  });

const createDraft = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/drafts',
      tags: ['Drafts'],
      summary: 'Create draft order from valid quote and artwork',
      description:
        'Stores immutable configuration and pricing snapshots and initializes pending proof v1.',
    }),
  )
  .input(createDraftOrderInputSchema)
  .output(draftOrderSchema)
  .handler(async ({ context, input }) => {
    const [profile] = await context.db
      .select({
        companyName: customerProfile.companyName,
        phone: customerProfile.phone,
      })
      .from(customerProfile)
      .where(eq(customerProfile.userId, context.user.id))
      .limit(1);

    if (!profile?.companyName?.trim() || !profile?.phone?.trim()) {
      throw new ORPCError('BAD_REQUEST', {
        message:
          'Please complete your profile with your Company Name and Phone Number before creating an order.',
      });
    }

    const [quote] = await context.db
      .select()
      .from(quoteSnapshot)
      .where(eq(quoteSnapshot.id, input.quoteId))
      .limit(1);

    if (!quote) {
      throw new ORPCError('NOT_FOUND', { message: `Quote "${input.quoteId}" was not found.` });
    }

    if (quote.expiresAt.getTime() <= Date.now()) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'This quote has expired. Please generate a fresh quote before creating a draft.',
      });
    }

    const [artwork] = await context.db
      .select()
      .from(artworkUpload)
      .where(and(eq(artworkUpload.id, input.artworkId), eq(artworkUpload.userId, context.user.id)))
      .limit(1);

    if (!artwork) {
      throw new ORPCError('NOT_FOUND', {
        message: `Artwork "${input.artworkId}" was not found for your account.`,
      });
    }

    const draftId = `drf_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
    const proofId = `prf_${randomUUID().replaceAll('-', '').slice(0, 16)}`;

    await context.db.insert(draftOrder).values({
      id: draftId,
      userId: context.user.id,
      quoteId: quote.id,
      artworkId: artwork.id,
      productId: quote.productId,
      categorySlug: quote.categorySlug,
      productSlug: quote.productSlug,
      productName: quote.productName,
      quantity: quote.quantity,
      selectedOptions: quote.selectedOptions,
      breakdown: quote.breakdown,
      status: 'pending_proof',
    });

    await context.db.insert(proofVersion).values({
      id: proofId,
      draftOrderId: draftId,
      versionNumber: 1,
      status: 'pending',
      previewNote:
        'Awaiting staff prepress proof generation. Automated proof rendering is not yet enabled.',
    });

    return loadOwnedDraft(context.db, draftId, context.user.id);
  });

const listDrafts = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/drafts',
      tags: ['Drafts'],
      summary: 'List active draft orders for signed-in customer',
    }),
  )
  .output(listDraftsOutputSchema)
  .handler(async ({ context }) => {
    const drafts = await context.db
      .select({ id: draftOrder.id })
      .from(draftOrder)
      .where(and(eq(draftOrder.userId, context.user.id), ne(draftOrder.status, 'paid')))
      .orderBy(desc(draftOrder.createdAt));

    const items = await Promise.all(
      drafts.map((d) => loadOwnedDraft(context.db, d.id, context.user.id)),
    );

    return { items };
  });

const getDraft = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/drafts/{draftId}',
      tags: ['Drafts'],
      summary: 'Get draft order and proof history',
    }),
  )
  .input(draftIdInputSchema)
  .output(draftOrderSchema)
  .handler(async ({ context, input }) => {
    return loadOwnedDraft(context.db, input.draftId, context.user.id);
  });

const approveProof = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/drafts/{draftId}/proofs/approve',
      tags: ['Drafts'],
      summary: 'Approve the latest ready proof version',
    }),
  )
  .input(approveProofInputSchema)
  .output(draftOrderSchema)
  .handler(async ({ context, input }) => {
    const draft = await loadOwnedDraft(context.db, input.draftId, context.user.id);
    const latest = draft.latestProof;

    if (!latest || latest.id !== input.proofVersionId) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Only the latest proof version can be approved.',
      });
    }

    if (latest.status !== 'ready') {
      throw new ORPCError('BAD_REQUEST', {
        message:
          latest.status === 'pending'
            ? 'Proof is still pending prepress generation and cannot be approved yet.'
            : `Proof version v${latest.versionNumber} is "${latest.status}" and cannot be approved.`,
      });
    }

    if (!latest.hasProofFile) {
      throw new ORPCError('BAD_REQUEST', {
        message: `Proof version v${latest.versionNumber} does not have an attached proof file yet and cannot be approved.`,
      });
    }

    await context.db
      .update(proofVersion)
      .set({
        status: 'approved',
        actedByUserId: context.user.id,
        actedAt: new Date(),
      })
      .where(eq(proofVersion.id, latest.id));

    await context.db
      .update(draftOrder)
      .set({ status: 'proof_approved' })
      .where(eq(draftOrder.id, draft.id));

    return loadOwnedDraft(context.db, draft.id, context.user.id);
  });

const requestProofChanges = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/drafts/{draftId}/proofs/request-changes',
      tags: ['Drafts'],
      summary: 'Request changes on the latest ready proof version',
    }),
  )
  .input(requestProofChangesInputSchema)
  .output(draftOrderSchema)
  .handler(async ({ context, input }) => {
    const draft = await loadOwnedDraft(context.db, input.draftId, context.user.id);
    const latest = draft.latestProof;

    if (!latest || latest.id !== input.proofVersionId) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Only the latest proof version can be updated.',
      });
    }

    if (latest.status !== 'ready') {
      throw new ORPCError('BAD_REQUEST', {
        message:
          latest.status === 'pending'
            ? 'Proof is still pending prepress generation.'
            : `Proof version v${latest.versionNumber} is "${latest.status}".`,
      });
    }

    await context.db
      .update(proofVersion)
      .set({
        status: 'changes_requested',
        actedByUserId: context.user.id,
        actedAt: new Date(),
        changeRequestNote: input.note,
      })
      .where(eq(proofVersion.id, latest.id));

    await context.db
      .update(draftOrder)
      .set({ status: 'changes_requested' })
      .where(eq(draftOrder.id, draft.id));

    return loadOwnedDraft(context.db, draft.id, context.user.id);
  });

const getArtworkSignedUrl = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/drafts/{draftId}/artwork-url',
      tags: ['Drafts'],
      summary: 'Generate a short-lived signed URL for the customer’s own uploaded artwork',
    }),
  )
  .input(draftIdInputSchema)
  .output(signedFileUrlOutputSchema)
  .handler(async ({ context, input }) => {
    const owned = await loadOwnedDraft(context.db, input.draftId, context.user.id);
    const [artwork] = await context.db
      .select()
      .from(artworkUpload)
      .where(and(eq(artworkUpload.id, owned.artworkId), eq(artworkUpload.userId, context.user.id)))
      .limit(1);

    if (!artwork) {
      throw new ORPCError('NOT_FOUND', { message: 'Artwork upload record not found.' });
    }

    const { data, error } = await supabaseAdmin.storage
      .from(artwork.storageBucket)
      .createSignedUrl(artwork.storagePath, 300);

    if (error || !data?.signedUrl) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: error?.message ?? 'Failed to create signed artwork URL.',
      });
    }

    return {
      url: data.signedUrl,
      fileName: artwork.fileName,
      mimeType: artwork.mimeType,
    };
  });

const getProofSignedUrl = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/drafts/{draftId}/proofs/{proofVersionId}/signed-url',
      tags: ['Drafts'],
      summary: 'Generate a short-lived signed URL for an attached proof version on an owned draft',
    }),
  )
  .input(draftProofSignedUrlInputSchema)
  .output(signedFileUrlOutputSchema)
  .handler(async ({ context, input }) => {
    const owned = await loadOwnedDraft(context.db, input.draftId, context.user.id);
    const [proof] = await context.db
      .select()
      .from(proofVersion)
      .where(
        and(eq(proofVersion.id, input.proofVersionId), eq(proofVersion.draftOrderId, owned.id)),
      )
      .limit(1);

    if (!proof) {
      throw new ORPCError('NOT_FOUND', { message: 'Proof version not found for this draft.' });
    }

    if (!proof.storageBucket || !proof.storagePath) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'This proof version does not have an attached proof file.',
      });
    }

    const { data, error } = await supabaseAdmin.storage
      .from(proof.storageBucket)
      .createSignedUrl(proof.storagePath, 300);

    if (error || !data?.signedUrl) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: error?.message ?? 'Failed to create signed proof URL.',
      });
    }

    return {
      url: data.signedUrl,
      fileName: proof.fileName ?? `proof-v${proof.versionNumber}`,
      mimeType: proof.mimeType ?? 'application/octet-stream',
    };
  });

export const draft = {
  uploadArtwork,
  createDraft,
  listDrafts,
  getDraft,
  getArtworkSignedUrl,
  getProofSignedUrl,
  approveProof,
  requestProofChanges,
};
