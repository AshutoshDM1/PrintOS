import type { ProductionJobStatus, ProductionOutputFormat } from '@print-os/api-contract';
import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { proofVersion } from './draft-schema.js';
import { order } from './order-schema.js';

export const productionJob = pgTable(
  'production_jobs',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id')
      .notNull()
      .references(() => order.id, { onDelete: 'cascade' }),
    draftOrderId: text('draft_order_id').notNull(),
    approvedProofVersionId: text('approved_proof_version_id')
      .notNull()
      .references(() => proofVersion.id),
    approvedProofVersionNumber: integer('approved_proof_version_number').notNull(),
    status: text('status').$type<ProductionJobStatus>().default('queued').notNull(),
    outputFormat: text('output_format').$type<ProductionOutputFormat>().default('both').notNull(),
    hasVariableData: boolean('has_variable_data').default(false).notNull(),
    variableDataRowCount: integer('variable_data_row_count').default(0).notNull(),
    variableDataCsv: text('variable_data_csv'),
    errorMessage: text('error_message'),
    requestedByUserId: uuid('requested_by_user_id').notNull(),
    startedAt: timestamp('started_at'),
    completedAt: timestamp('completed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index('production_jobs_orderId_idx').on(table.orderId),
    index('production_jobs_status_idx').on(table.status),
  ],
);

export const productionArtifact = pgTable(
  'production_artifacts',
  {
    id: text('id').primaryKey(),
    jobId: text('job_id')
      .notNull()
      .references(() => productionJob.id, { onDelete: 'cascade' }),
    orderId: text('order_id')
      .notNull()
      .references(() => order.id, { onDelete: 'cascade' }),
    proofVersionId: text('proof_version_id')
      .notNull()
      .references(() => proofVersion.id),
    rowIndex: integer('row_index'),
    fileName: text('file_name').notNull(),
    format: text('format').$type<'pdf' | 'png'>().notNull(),
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    storageBucket: text('storage_bucket').notNull(),
    storagePath: text('storage_path').notNull(),
    widthMm: doublePrecision('width_mm').notNull(),
    heightMm: doublePrecision('height_mm').notNull(),
    bleedMm: doublePrecision('bleed_mm').notNull(),
    dpi: integer('dpi').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('production_artifacts_jobId_idx').on(table.jobId),
    index('production_artifacts_orderId_idx').on(table.orderId),
  ],
);
