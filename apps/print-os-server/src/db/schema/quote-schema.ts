import type { QuoteBreakdownDTO, SelectedOptionSnapshotDTO } from '@print-os/api-contract';
import { integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { catalogProduct } from './catalog-schema.js';

export const quoteSnapshot = pgTable('quote_snapshots', {
  id: text('id').primaryKey(),
  productId: text('product_id')
    .notNull()
    .references(() => catalogProduct.id, { onDelete: 'cascade' }),
  categorySlug: text('category_slug').notNull(),
  productSlug: text('product_slug').notNull(),
  productName: text('product_name').notNull(),
  quantity: integer('quantity').notNull(),
  selectedOptions: jsonb('selected_options').$type<SelectedOptionSnapshotDTO[]>().notNull(),
  breakdown: jsonb('breakdown').$type<QuoteBreakdownDTO>().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
