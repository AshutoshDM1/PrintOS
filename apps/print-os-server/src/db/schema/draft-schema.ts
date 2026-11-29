import type {
  DraftOrderStatus,
  ProofVersionStatus,
  QuoteBreakdownDTO,
  SelectedOptionSnapshotDTO,
} from '@print-os/api-contract';
import { index, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { authUsers } from './customer-schema.js';

export const artworkUpload = pgTable(
  'artwork_uploads',
  {
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    fileName: text('file_name').notNull(),
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    storageBucket: text('storage_bucket').notNull(),
    storagePath: text('storage_path').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('artwork_uploads_userId_idx').on(table.userId)],
);

export const draftOrder = pgTable(
  'draft_orders',
  {
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    quoteId: text('quote_id').notNull(),
    artworkId: text('artwork_id')
      .notNull()
      .references(() => artworkUpload.id),
    productId: text('product_id').notNull(),
    categorySlug: text('category_slug').notNull(),
    productSlug: text('product_slug').notNull(),
    productName: text('product_name').notNull(),
    quantity: integer('quantity').notNull(),
    selectedOptions: jsonb('selected_options').$type<SelectedOptionSnapshotDTO[]>().notNull(),
    breakdown: jsonb('breakdown').$type<QuoteBreakdownDTO>().notNull(),
    status: text('status').$type<DraftOrderStatus>().default('pending_proof').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index('draft_orders_userId_idx').on(table.userId)],
);

export const proofVersion = pgTable(
  'proof_versions',
  {
    id: text('id').primaryKey(),
    draftOrderId: text('draft_order_id')
      .notNull()
      .references(() => draftOrder.id, { onDelete: 'cascade' }),
    versionNumber: integer('version_number').notNull(),
    status: text('status').$type<ProofVersionStatus>().default('pending').notNull(),
    storageBucket: text('storage_bucket'),
    storagePath: text('storage_path'),
    fileName: text('file_name'),
    mimeType: text('mime_type'),
    sizeBytes: integer('size_bytes'),
    previewNote: text('preview_note'),
    actedByUserId: uuid('acted_by_user_id'),
    actedAt: timestamp('acted_at'),
    changeRequestNote: text('change_request_note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('proof_versions_draftOrderId_idx').on(table.draftOrderId)],
);
