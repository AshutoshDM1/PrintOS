import { createHash, randomUUID } from 'node:crypto';
import {
  generateProductionFilesInputSchema,
  orderIdInputSchema,
  productionArtifactIdInputSchema,
  productionArtifactSignedUrlOutputSchema,
  type ProductionJobDTO,
  productionJobSchema,
  productionWorkspaceOutputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import type { Database } from '../../db/index.js';
import {
  catalogProductTemplate,
  order,
  productionArtifact,
  productionJob,
  proofVersion,
} from '../../db/schema.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import { adminBase } from '../../orpc.js';
import { SEED_PRODUCT_TEMPLATES } from '../catalog/seed/catalog.seed.js';
import { enqueueProductionJob } from './production.queue.js';
import { parseVariableDataCsv } from './variable-data.js';

function mapArtifactRow(row: typeof productionArtifact.$inferSelect) {
  return {
    id: row.id,
    jobId: row.jobId,
    orderId: row.orderId,
    proofVersionId: row.proofVersionId,
    rowIndex: row.rowIndex ?? null,
    fileName: row.fileName,
    format: row.format,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    widthMm: row.widthMm,
    heightMm: row.heightMm,
    bleedMm: row.bleedMm,
    dpi: row.dpi,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapJobRow(
  row: typeof productionJob.$inferSelect,
  artifacts: Array<typeof productionArtifact.$inferSelect>,
): ProductionJobDTO {
  return {
    id: row.id,
    orderId: row.orderId,
    draftOrderId: row.draftOrderId,
    approvedProofVersionId: row.approvedProofVersionId,
    approvedProofVersionNumber: row.approvedProofVersionNumber,
    status: row.status,
    outputFormat: row.outputFormat,
    hasVariableData: row.hasVariableData,
    variableDataRowCount: row.variableDataRowCount,
    errorMessage: row.errorMessage ?? null,
    startedAt: row.startedAt ? row.startedAt.toISOString() : null,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    artifacts: artifacts.map(mapArtifactRow),
  };
}

async function getSpecValidation(database: Database, productId: string) {
  let [template] = await database
    .select()
    .from(catalogProductTemplate)
    .where(eq(catalogProductTemplate.productId, productId))
    .limit(1);

  if (!template) {
    const seedTpl = SEED_PRODUCT_TEMPLATES.find((t) => t.productId === productId);
    if (seedTpl) {
      await database.insert(catalogProductTemplate).values(seedTpl).onConflictDoNothing();
      [template] = await database
        .select()
        .from(catalogProductTemplate)
        .where(eq(catalogProductTemplate.productId, productId))
        .limit(1);
    }
  }

  if (!template) {
    return {
      template: null,
      hasConfirmedSpec: false,
      specBlockerReason:
        'Production specification is not configured for this product. Set dimensions, bleed, DPI, color profile, and output naming in Catalog → Template & Bounds first.',
    };
  }

  if (
    template.printAreaWidthMm <= 0 ||
    template.printAreaHeightMm <= 0 ||
    template.minDpi < 72 ||
    !template.colorProfile ||
    !template.outputNamingPattern
  ) {
    return {
      template,
      hasConfirmedSpec: false,
      specBlockerReason:
        'Product template has incomplete dimensions, DPI, color profile, or output naming configuration.',
    };
  }

  return {
    template,
    hasConfirmedSpec: true,
    specBlockerReason: null,
  };
}

const getWorkspace = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/orders/{orderId}/production-files',
      tags: ['Production Files'],
      summary: 'Get production specification readiness, proof lock status, and generation jobs',
    }),
  )
  .input(orderIdInputSchema)
  .output(productionWorkspaceOutputSchema)
  .handler(async ({ context, input }) => {
    const [ord] = await context.db.select().from(order).where(eq(order.id, input.orderId)).limit(1);

    if (!ord) {
      throw new ORPCError('NOT_FOUND', { message: `Order "${input.orderId}" was not found.` });
    }

    const [specInfo, proofs, jobs] = await Promise.all([
      getSpecValidation(context.db, ord.productId),
      context.db
        .select()
        .from(proofVersion)
        .where(eq(proofVersion.draftOrderId, ord.draftOrderId))
        .orderBy(desc(proofVersion.versionNumber)),
      context.db
        .select()
        .from(productionJob)
        .where(eq(productionJob.orderId, ord.id))
        .orderBy(desc(productionJob.createdAt)),
    ]);

    const latestProof = proofs[0] ?? null;
    const downloadsUnlocked = Boolean(latestProof && latestProof.status === 'approved');
    const downloadLockReason = !latestProof
      ? 'No proof version exists for this order.'
      : latestProof.status !== 'approved'
        ? `Latest proof v${latestProof.versionNumber} is "${latestProof.status.replaceAll('_', ' ')}". Production downloads unlock only when the current proof version is approved.`
        : null;

    const jobIds = jobs.map((j) => j.id);
    const artifacts =
      jobIds.length > 0
        ? await context.db
            .select()
            .from(productionArtifact)
            .where(inArray(productionArtifact.jobId, jobIds))
            .orderBy(asc(productionArtifact.rowIndex), asc(productionArtifact.fileName))
        : [];

    const artifactsByJob = new Map<string, typeof artifacts>();
    for (const a of artifacts) {
      const list = artifactsByJob.get(a.jobId) ?? [];
      list.push(a);
      artifactsByJob.set(a.jobId, list);
    }

    return {
      orderId: ord.id,
      orderNumber: ord.orderNumber,
      productId: ord.productId,
      productName: ord.productName,
      hasConfirmedSpec: specInfo.hasConfirmedSpec,
      specBlockerReason: specInfo.specBlockerReason,
      allowVariableData: specInfo.template?.allowVariableData ?? false,
      latestProofVersionNumber: latestProof?.versionNumber ?? null,
      latestProofStatus: latestProof?.status ?? null,
      downloadsUnlocked,
      downloadLockReason,
      jobs: jobs.map((j) => mapJobRow(j, artifactsByJob.get(j.id) ?? [])),
    };
  });

const generate = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/orders/{orderId}/production-files/generate',
      tags: ['Production Files'],
      summary: 'Queue server-side PDF/PNG production-file generation for an approved order',
    }),
  )
  .input(generateProductionFilesInputSchema)
  .output(productionJobSchema)
  .handler(async ({ context, input }) => {
    const [ord] = await context.db.select().from(order).where(eq(order.id, input.orderId)).limit(1);

    if (!ord) {
      throw new ORPCError('NOT_FOUND', { message: `Order "${input.orderId}" was not found.` });
    }

    const specInfo = await getSpecValidation(context.db, ord.productId);
    if (!specInfo.hasConfirmedSpec || !specInfo.template) {
      throw new ORPCError('BAD_REQUEST', {
        message: specInfo.specBlockerReason ?? 'Production specification is missing.',
      });
    }

    const proofs = await context.db
      .select()
      .from(proofVersion)
      .where(eq(proofVersion.draftOrderId, ord.draftOrderId))
      .orderBy(desc(proofVersion.versionNumber));

    const latestProof = proofs[0];
    if (!latestProof || latestProof.status !== 'approved') {
      throw new ORPCError('BAD_REQUEST', {
        message:
          'Production files can only be generated when the exact current proof version is approved.',
      });
    }

    const csvText = input.variableDataCsv?.trim() || undefined;
    let rowCount = 0;

    if (csvText) {
      if (!specInfo.template.allowVariableData) {
        throw new ORPCError('BAD_REQUEST', {
          message: 'Variable-data CSV ingestion is not enabled on this product template.',
        });
      }
      try {
        const parsed = parseVariableDataCsv(csvText, specInfo.template.placeholders);
        rowCount = parsed.length;
      } catch (err) {
        throw new ORPCError('BAD_REQUEST', {
          message: err instanceof Error ? err.message : 'Invalid variable-data CSV.',
        });
      }
    }

    const payloadHash = createHash('sha256')
      .update(`${ord.id}:${latestProof.id}:${input.outputFormat}:${csvText ?? ''}`)
      .digest('hex')
      .slice(0, 12);
    const dedupeKey = `prod_${ord.id}_v${latestProof.versionNumber}_${payloadHash}`;

    // Check for an existing queued/processing/completed job with the exact same configuration
    const existingJobs = await context.db
      .select()
      .from(productionJob)
      .where(
        and(
          eq(productionJob.orderId, ord.id),
          eq(productionJob.approvedProofVersionId, latestProof.id),
          eq(productionJob.outputFormat, input.outputFormat),
        ),
      )
      .orderBy(desc(productionJob.createdAt))
      .limit(1);

    const existing = existingJobs[0];
    if (
      existing &&
      (existing.status === 'queued' || existing.status === 'processing') &&
      existing.hasVariableData === Boolean(csvText)
    ) {
      return mapJobRow(existing, []);
    }

    const jobId = `pjob_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
    const [created] = await context.db
      .insert(productionJob)
      .values({
        id: jobId,
        orderId: ord.id,
        draftOrderId: ord.draftOrderId,
        approvedProofVersionId: latestProof.id,
        approvedProofVersionNumber: latestProof.versionNumber,
        status: 'queued',
        outputFormat: input.outputFormat,
        hasVariableData: Boolean(csvText),
        variableDataRowCount: rowCount,
        variableDataCsv: csvText ?? null,
        requestedByUserId: context.user.id,
      })
      .returning();

    if (!created) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Failed to create production generation job.',
      });
    }

    await enqueueProductionJob(context.db, created.id, dedupeKey);

    return mapJobRow(created, []);
  });

const getArtifactSignedUrl = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/orders/{orderId}/production-files/{artifactId}/signed-url',
      tags: ['Production Files'],
      summary: 'Generate a short-lived signed URL for an approved production artifact (admin only)',
    }),
  )
  .input(productionArtifactIdInputSchema)
  .output(productionArtifactSignedUrlOutputSchema)
  .handler(async ({ context, input }) => {
    const [ord] = await context.db.select().from(order).where(eq(order.id, input.orderId)).limit(1);

    if (!ord) {
      throw new ORPCError('NOT_FOUND', { message: `Order "${input.orderId}" was not found.` });
    }

    const [artifact] = await context.db
      .select()
      .from(productionArtifact)
      .where(
        and(eq(productionArtifact.id, input.artifactId), eq(productionArtifact.orderId, ord.id)),
      )
      .limit(1);

    if (!artifact) {
      throw new ORPCError('NOT_FOUND', {
        message: 'Production artifact not found for this order.',
      });
    }

    const proofs = await context.db
      .select()
      .from(proofVersion)
      .where(eq(proofVersion.draftOrderId, ord.draftOrderId))
      .orderBy(desc(proofVersion.versionNumber));

    const latestProof = proofs[0];
    if (
      !latestProof ||
      latestProof.status !== 'approved' ||
      artifact.proofVersionId !== latestProof.id
    ) {
      throw new ORPCError('FORBIDDEN', {
        message:
          'Production file download is locked because a newer proof version exists or the current proof is not approved.',
      });
    }

    const { data, error } = await supabaseAdmin.storage
      .from(artifact.storageBucket)
      .createSignedUrl(artifact.storagePath, 300);

    if (error || !data?.signedUrl) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: error?.message ?? 'Failed to create signed production artifact URL.',
      });
    }

    return {
      url: data.signedUrl,
      fileName: artifact.fileName,
      mimeType: artifact.mimeType,
    };
  });

export const productionFiles = {
  getWorkspace,
  generate,
  getArtifactSignedUrl,
};
