import {
  listNotificationsInputSchema,
  listNotificationsOutputSchema,
  notificationEventSchema,
  retryNotificationInputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { desc, eq, sql } from 'drizzle-orm';
import { notificationEvent } from '../../db/schema.js';
import { adminBase } from '../../orpc.js';
import { attemptSendNotification } from './notification.service.js';

function mapNotificationRow(row: typeof notificationEvent.$inferSelect) {
  return {
    id: row.id,
    eventKey: row.eventKey,
    eventType: row.eventType,
    recipientEmail: row.recipientEmail,
    subject: row.subject,
    orderId: row.orderId ?? null,
    draftOrderId: row.draftOrderId ?? null,
    status: row.status,
    attempts: row.attempts,
    lastError: row.lastError ?? null,
    sentAt: row.sentAt ? row.sentAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

const list = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/notifications',
      tags: ['Notifications'],
      summary: 'List transactional email notification events and delivery states',
    }),
  )
  .input(listNotificationsInputSchema)
  .output(listNotificationsOutputSchema)
  .handler(async ({ context, input }) => {
    const offset = (input.page - 1) * input.limit;
    const whereClause = input.status ? eq(notificationEvent.status, input.status) : undefined;

    const [rows, countResult] = await Promise.all([
      context.db
        .select()
        .from(notificationEvent)
        .where(whereClause)
        .orderBy(desc(notificationEvent.createdAt))
        .limit(input.limit)
        .offset(offset),
      context.db
        .select({ count: sql<number>`count(*)::int` })
        .from(notificationEvent)
        .where(whereClause),
    ]);

    return {
      items: rows.map(mapNotificationRow),
      total: countResult[0]?.count ?? 0,
      page: input.page,
      limit: input.limit,
    };
  });

const retry = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/notifications/{id}/retry',
      tags: ['Notifications'],
      summary: 'Retry a failed transactional email notification',
    }),
  )
  .input(retryNotificationInputSchema)
  .output(notificationEventSchema)
  .handler(async ({ context, input }) => {
    const [existing] = await context.db
      .select()
      .from(notificationEvent)
      .where(eq(notificationEvent.id, input.id))
      .limit(1);

    if (!existing) {
      throw new ORPCError('NOT_FOUND', { message: 'Notification event not found.' });
    }

    if (existing.status === 'sent') {
      return mapNotificationRow(existing);
    }

    const updated = await attemptSendNotification(context.db, existing.id);
    return mapNotificationRow(updated);
  });

export const notifications = {
  list,
  retry,
};
