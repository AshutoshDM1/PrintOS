import type {
  OrderStatus,
  QuoteBreakdownDTO,
  SelectedOptionSnapshotDTO,
  ShippingAddressDTO,
} from '@print-os/api-contract';
import { index, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { authUsers } from './customer-schema.js';
import { draftOrder } from './draft-schema.js';

export const order = pgTable(
  'orders',
  {
    id: text('id').primaryKey(),
    orderNumber: text('order_number').notNull().unique(),
    userId: uuid('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    draftOrderId: text('draft_order_id')
      .notNull()
      .references(() => draftOrder.id),
    quoteId: text('quote_id').notNull(),
    artworkId: text('artwork_id').notNull(),
    artworkFileName: text('artwork_file_name').notNull(),
    productId: text('product_id').notNull(),
    categorySlug: text('category_slug').notNull(),
    productSlug: text('product_slug').notNull(),
    productName: text('product_name').notNull(),
    quantity: integer('quantity').notNull(),
    selectedOptions: jsonb('selected_options').$type<SelectedOptionSnapshotDTO[]>().notNull(),
    breakdown: jsonb('breakdown').$type<QuoteBreakdownDTO>().notNull(),
    shippingAddress: jsonb('shipping_address').$type<ShippingAddressDTO>().notNull(),
    status: text('status').$type<OrderStatus>().default('awaiting_payment').notNull(),
    paymentProvider: text('payment_provider').notNull(),
    providerOrderId: text('provider_order_id'),
    paidAt: timestamp('paid_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index('orders_userId_idx').on(table.userId)],
);

export const paymentTransaction = pgTable(
  'payment_transactions',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id')
      .notNull()
      .references(() => order.id, { onDelete: 'cascade' }),
    provider: text('provider').notNull(),
    providerOrderId: text('provider_order_id').notNull(),
    providerPaymentId: text('provider_payment_id'),
    amount: integer('amount').notNull(), // minor units (paise)
    currency: text('currency').notNull(),
    status: text('status').notNull(), // created | captured | failed
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index('payment_transactions_orderId_idx').on(table.orderId)],
);

export const webhookEvent = pgTable('webhook_events', {
  id: text('id').primaryKey(),
  provider: text('provider').notNull(),
  eventType: text('event_type').notNull(),
  orderId: text('order_id'),
  processedAt: timestamp('processed_at').defaultNow().notNull(),
});
