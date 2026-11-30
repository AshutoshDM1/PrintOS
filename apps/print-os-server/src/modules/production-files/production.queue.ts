import { randomUUID } from 'node:crypto';
import { Queue, Worker } from 'bullmq';
import { desc, eq } from 'drizzle-orm';
import type { Database } from '../../db/index.js';
import {
  artworkUpload,
  catalogProductTemplate,
  order,
  productionArtifact,
  productionJob,
  proofVersion,
} from '../../db/schema.js';
import { createRedisConnection } from '../../lib/redis.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import { SEED_PRODUCT_TEMPLATES } from '../catalog/seed/catalog.seed.js';
import { generateProductionOutputs } from './generator.js';
import { parseVariableDataCsv } from './variable-data.js';

export const PRIVATE_PRODUCTION_BUCKET = 'printos-production-private';
const PRODUCTION_QUEUE_NAME = 'production-files';

async function ensurePrivateProductionBucket() {
  const { data: buckets } = await supabaseAdmin.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === PRIVATE_PRODUCTION_BUCKET);
  if (!exists) {
    await supabaseAdmin.storage.createBucket(PRIVATE_PRODUCTION_BUCKET, {
      public: false,
      fileSizeLimit: 50 * 1024 * 1024,
      allowedMimeTypes: ['application/pdf', 'image/png'],
    });
  }
}

export async function executeProductionJob(database: Database, jobId: string): Promise<void> {
  const [job] = await database
    .select()
    .from(productionJob)
    .where(eq(productionJob.id, jobId))
    .limit(1);

  if (!job) {
    throw new Error(`Production job "${jobId}" not found.`);
  }

  if (job.status === 'completed') {
    return;
  }

  await database
    .update(productionJob)
    .set({ status: 'processing', startedAt: new Date(), errorMessage: null })
    .where(eq(productionJob.id, job.id));

  try {
    const [ord] = await database.select().from(order).where(eq(order.id, job.orderId)).limit(1);

    if (!ord) {
      throw new Error(`Order "${job.orderId}" not found.`);
    }

    const proofs = await database
      .select()
      .from(proofVersion)
      .where(eq(proofVersion.draftOrderId, ord.draftOrderId))
      .orderBy(desc(proofVersion.versionNumber));

    const latestProof = proofs[0];
    if (
      !latestProof ||
      latestProof.id !== job.approvedProofVersionId ||
      latestProof.status !== 'approved'
    ) {
      throw new Error(
        'Cannot generate production files: the approved proof version is no longer the active approved proof.',
      );
    }

    let [template] = await database
      .select()
      .from(catalogProductTemplate)
      .where(eq(catalogProductTemplate.productId, ord.productId))
      .limit(1);

    if (!template) {
      const seedTpl = SEED_PRODUCT_TEMPLATES.find((t) => t.productId === ord.productId);
      if (seedTpl) {
        await database.insert(catalogProductTemplate).values(seedTpl).onConflictDoNothing();
        [template] = await database
          .select()
          .from(catalogProductTemplate)
          .where(eq(catalogProductTemplate.productId, ord.productId))
          .limit(1);
      }
    }

    if (!template) {
      throw new Error(
        'Production specification is not configured for this product. Configure template dimensions, bleed, and DPI in Catalog first.',
      );
    }

    let artworkBuffer: Buffer | null = null;
    let artworkMimeType: string | null = null;

    // Prefer the staff-approved proof file so print output matches the approved proof
    if (latestProof.storageBucket && latestProof.storagePath) {
      const { data: downloadedProof } = await supabaseAdmin.storage
        .from(latestProof.storageBucket)
        .download(latestProof.storagePath);
      if (downloadedProof) {
        artworkBuffer = Buffer.from(await downloadedProof.arrayBuffer());
        artworkMimeType = latestProof.mimeType;
      }
    }

    if (!artworkBuffer) {
      const [artwork] = await database
        .select()
        .from(artworkUpload)
        .where(eq(artworkUpload.id, ord.artworkId))
        .limit(1);

      if (artwork) {
        const { data: downloaded } = await supabaseAdmin.storage
          .from(artwork.storageBucket)
          .download(artwork.storagePath);
        if (downloaded) {
          artworkBuffer = Buffer.from(await downloaded.arrayBuffer());
          artworkMimeType = artwork.mimeType;
        }
      }
    }

    const variableRows =
      job.hasVariableData && job.variableDataCsv
        ? parseVariableDataCsv(job.variableDataCsv, template.placeholders)
        : null;

    const generated = await generateProductionOutputs({
      spec: {
        productFamily: template.productFamily,
        printAreaWidthMm: template.printAreaWidthMm,
        printAreaHeightMm: template.printAreaHeightMm,
        bleedMm: template.bleedMm,
        safeMarginMm: template.safeMarginMm,
        minDpi: template.minDpi,
        colorProfile: template.colorProfile,
        supportedFonts: template.supportedFonts,
        outputNamingPattern: template.outputNamingPattern,
        allowVariableData: template.allowVariableData,
        placeholders: template.placeholders,
      },
      orderNumber: ord.orderNumber,
      productSlug: ord.productSlug,
      proofVersionNumber: job.approvedProofVersionNumber,
      outputFormat: job.outputFormat,
      artworkBuffer,
      artworkMimeType,
      variableRows,
    });

    await ensurePrivateProductionBucket();

    // Remove prior artifacts for this job on retry so duplicates never conflict
    await database.delete(productionArtifact).where(eq(productionArtifact.jobId, job.id));

    for (const item of generated) {
      const storagePath = `production/${ord.orderNumber}/v${job.approvedProofVersionNumber}/${item.fileName}`;
      const { error: uploadError } = await supabaseAdmin.storage
        .from(PRIVATE_PRODUCTION_BUCKET)
        .upload(storagePath, item.buffer, {
          contentType: item.mimeType,
          upsert: true,
        });

      if (uploadError) {
        throw new Error(`Failed to store artifact "${item.fileName}": ${uploadError.message}`);
      }

      await database.insert(productionArtifact).values({
        id: `artf_${randomUUID().replaceAll('-', '').slice(0, 16)}`,
        jobId: job.id,
        orderId: ord.id,
        proofVersionId: job.approvedProofVersionId,
        rowIndex: item.rowIndex,
        fileName: item.fileName,
        format: item.format,
        mimeType: item.mimeType,
        sizeBytes: item.buffer.length,
        storageBucket: PRIVATE_PRODUCTION_BUCKET,
        storagePath,
        widthMm: item.widthMm,
        heightMm: item.heightMm,
        bleedMm: item.bleedMm,
        dpi: item.dpi,
      });
    }

    await database
      .update(productionJob)
      .set({
        status: 'completed',
        completedAt: new Date(),
        errorMessage: null,
      })
      .where(eq(productionJob.id, job.id));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Production generation failed.';
    await database
      .update(productionJob)
      .set({
        status: 'failed',
        errorMessage: message,
        completedAt: new Date(),
      })
      .where(eq(productionJob.id, job.id));
  }
}

let productionQueue: Queue<{ jobId: string }> | null = null;

function getProductionQueue(): Queue<{ jobId: string }> {
  if (!productionQueue) {
    productionQueue = new Queue<{ jobId: string }>(PRODUCTION_QUEUE_NAME, {
      connection: createRedisConnection(),
    });
  }
  return productionQueue;
}

export async function enqueueProductionJob(
  database: Database,
  jobId: string,
  dedupeKey: string,
): Promise<void> {
  try {
    const queue = getProductionQueue();
    await queue.add(
      'generate',
      { jobId },
      {
        jobId: dedupeKey,
        removeOnComplete: 100,
        removeOnFail: 100,
      },
    );
  } catch (err) {
    console.warn('BullMQ enqueue failed, falling back to async background execution:', err);
    void executeProductionJob(database, jobId);
  }
}

export function startProductionWorker(database: Database): Worker<{ jobId: string }> {
  const worker = new Worker<{ jobId: string }>(
    PRODUCTION_QUEUE_NAME,
    async (bullJob) => {
      await executeProductionJob(database, bullJob.data.jobId);
    },
    {
      connection: createRedisConnection(),
      concurrency: 2,
    },
  );

  worker.on('failed', (job, err) => {
    console.error(`Production worker failed for job ${job?.id}:`, err);
  });

  return worker;
}
