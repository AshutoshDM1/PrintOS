import { randomUUID } from 'node:crypto';
import {
  adminProofSignedUrlInputSchema,
  adminProofSignedUrlOutputSchema,
  adminUploadProofInputSchema,
  ALLOWED_ARTWORK_MIME_TYPES,
  draftOrderSchema,
  MAX_PROOF_SIZE_BYTES,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, desc, eq } from 'drizzle-orm';
import { artworkUpload, customerProfile, draftOrder, proofVersion } from '../../db/schema.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import { adminBase } from '../../orpc.js';
import { dispatchNotification } from '../notifications/index.js';

const PRIVATE_PROOF_BUCKET = 'printos-proofs-private';

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'proof';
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

async function ensurePrivateProofBucket() {
  const { data: buckets } = await supabaseAdmin.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === PRIVATE_PROOF_BUCKET);
  if (!exists) {
    await supabaseAdmin.storage.createBucket(PRIVATE_PROOF_BUCKET, {
      public: false,
      fileSizeLimit: MAX_PROOF_SIZE_BYTES,
      allowedMimeTypes: [...ALLOWED_ARTWORK_MIME_TYPES],
    });
  }
}

const uploadAndPublish = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/drafts/{draftId}/proofs/upload',
      tags: ['Admin Proofs'],
      summary: 'Upload a private proof file and publish a new immutable proof version',
    }),
  )
  .input(adminUploadProofInputSchema)
  .output(draftOrderSchema)
  .handler(async ({ context, input }) => {
    const [draft] = await context.db
      .select()
      .from(draftOrder)
      .where(eq(draftOrder.id, input.draftId))
      .limit(1);

    if (!draft) {
      throw new ORPCError('NOT_FOUND', { message: `Draft "${input.draftId}" was not found.` });
    }

    if (draft.status === 'paid' || draft.status === 'cancelled') {
      throw new ORPCError('BAD_REQUEST', {
        message: `Cannot upload proof for a "${draft.status}" draft.`,
      });
    }

    const base64Body = input.contentBase64.includes(',')
      ? (input.contentBase64.split(',')[1] ?? '')
      : input.contentBase64;
    const buffer = Buffer.from(base64Body, 'base64');

    if (buffer.length === 0 || buffer.length > MAX_PROOF_SIZE_BYTES) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Proof file size is invalid or exceeds 15 MB.',
      });
    }

    if (!verifyMagicBytes(buffer, input.mimeType)) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Proof file content does not match the declared MIME type.',
      });
    }

    const existingProofs = await context.db
      .select()
      .from(proofVersion)
      .where(eq(proofVersion.draftOrderId, draft.id))
      .orderBy(desc(proofVersion.versionNumber));

    const latest = existingProofs[0];
    const targetVersion =
      latest && latest.status === 'pending' && !latest.storagePath
        ? latest.versionNumber
        : (latest?.versionNumber ?? 0) + 1;

    const safeName = sanitizeFileName(input.fileName);
    const storagePath = `proofs/${draft.id}/v${targetVersion}/${safeName}`;

    await ensurePrivateProofBucket();

    const { error: uploadError } = await supabaseAdmin.storage
      .from(PRIVATE_PROOF_BUCKET)
      .upload(storagePath, buffer, {
        contentType: input.mimeType,
        upsert: true,
      });

    if (uploadError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: uploadError.message || 'Failed to upload proof file to private storage.',
      });
    }

    const now = new Date();
    const note =
      input.previewNote?.trim() ||
      `Proof v${targetVersion} (${safeName}) uploaded and ready for customer approval.`;

    if (latest && latest.status === 'pending' && !latest.storagePath) {
      await context.db
        .update(proofVersion)
        .set({
          status: 'ready',
          storageBucket: PRIVATE_PROOF_BUCKET,
          storagePath,
          fileName: safeName,
          mimeType: input.mimeType,
          sizeBytes: buffer.length,
          previewNote: note,
          actedByUserId: context.user.id,
          actedAt: now,
        })
        .where(eq(proofVersion.id, latest.id));
    } else {
      if (latest && (latest.status === 'approved' || latest.status === 'ready')) {
        await context.db
          .update(proofVersion)
          .set({ status: 'superseded' })
          .where(eq(proofVersion.id, latest.id));
      }

      await context.db.insert(proofVersion).values({
        id: `prf_${randomUUID().replaceAll('-', '').slice(0, 16)}`,
        draftOrderId: draft.id,
        versionNumber: targetVersion,
        status: 'ready',
        storageBucket: PRIVATE_PROOF_BUCKET,
        storagePath,
        fileName: safeName,
        mimeType: input.mimeType,
        sizeBytes: buffer.length,
        previewNote: note,
        actedByUserId: context.user.id,
        actedAt: now,
      });
    }

    await context.db
      .update(draftOrder)
      .set({ status: 'proof_ready' })
      .where(eq(draftOrder.id, draft.id));

    const [artwork] = await context.db
      .select()
      .from(artworkUpload)
      .where(eq(artworkUpload.id, draft.artworkId))
      .limit(1);

    const updatedProofs = await context.db
      .select()
      .from(proofVersion)
      .where(eq(proofVersion.draftOrderId, draft.id))
      .orderBy(desc(proofVersion.versionNumber));

    const latestProofRow = updatedProofs[0];
    if (latestProofRow) {
      const [cust] = await context.db
        .select({ email: customerProfile.email, fullName: customerProfile.fullName })
        .from(customerProfile)
        .where(eq(customerProfile.userId, draft.userId))
        .limit(1);

      if (cust?.email) {
        await dispatchNotification(context.db, {
          eventKey: `proof_ready:${latestProofRow.id}`,
          eventType: 'proof.ready',
          recipientEmail: cust.email,
          subject: `Proof v${latestProofRow.versionNumber} ready for ${draft.productName}`,
          body: `Hello ${cust.fullName},\n\nPrepress proof v${latestProofRow.versionNumber} for ${draft.productName} is ready for your review and approval.\n\nThank you,\nPrintOS`,
          draftOrderId: draft.id,
        });
      }
    }

    const formatted = updatedProofs.map((p) => ({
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

    return {
      id: draft.id,
      quoteId: draft.quoteId,
      artworkId: draft.artworkId,
      artworkFileName: artwork?.fileName ?? 'artwork',
      artworkMimeType: artwork?.mimeType ?? 'application/octet-stream',
      artworkSizeBytes: artwork?.sizeBytes ?? 1,
      productId: draft.productId,
      categorySlug: draft.categorySlug,
      productSlug: draft.productSlug,
      productName: draft.productName,
      quantity: draft.quantity,
      selectedOptions: draft.selectedOptions,
      breakdown: draft.breakdown,
      status: 'proof_ready',
      latestProof: formatted[0] ?? null,
      proofHistory: formatted,
      checkoutAllowed: false,
      createdAt: draft.createdAt.toISOString(),
      updatedAt: now.toISOString(),
    };
  });

const getProofSignedUrl = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/drafts/{draftId}/proofs/{proofVersionId}/signed-url',
      tags: ['Admin Proofs'],
      summary: 'Generate a short-lived signed URL for a private proof version artifact',
    }),
  )
  .input(adminProofSignedUrlInputSchema)
  .output(adminProofSignedUrlOutputSchema)
  .handler(async ({ context, input }) => {
    const [proof] = await context.db
      .select()
      .from(proofVersion)
      .where(
        and(
          eq(proofVersion.id, input.proofVersionId),
          eq(proofVersion.draftOrderId, input.draftId),
        ),
      )
      .limit(1);

    if (!proof) {
      throw new ORPCError('NOT_FOUND', {
        message: 'Proof version was not found for this draft.',
      });
    }

    if (!proof.storageBucket || !proof.storagePath) {
      throw new ORPCError('BAD_REQUEST', {
        message:
          'This proof version only has a status note and does not have an attached proof file.',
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

export const adminProofs = {
  uploadAndPublish,
  getProofSignedUrl,
};
