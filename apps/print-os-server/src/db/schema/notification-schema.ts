import type { NotificationStatus } from '@print-os/api-contract';
import { index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const notificationEvent = pgTable(
  'notification_events',
  {
    id: text('id').primaryKey(),
    eventKey: text('event_key').notNull().unique(),
    eventType: text('event_type').notNull(),
    recipientEmail: text('recipient_email').notNull(),
    subject: text('subject').notNull(),
    body: text('body').notNull(),
    orderId: text('order_id'),
    draftOrderId: text('draft_order_id'),
    status: text('status').$type<NotificationStatus>().default('pending').notNull(),
    attempts: integer('attempts').default(0).notNull(),
    lastError: text('last_error'),
    sentAt: timestamp('sent_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index('notification_events_status_idx').on(table.status),
    index('notification_events_createdAt_idx').on(table.createdAt),
  ],
);
