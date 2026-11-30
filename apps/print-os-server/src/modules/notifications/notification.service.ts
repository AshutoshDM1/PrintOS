import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { Database } from '../../db/index.js';
import { notificationEvent } from '../../db/schema.js';

const DEMO_DOMAINS = new Set([
  'printos.demo',
  'printos.local',
  'example.com',
  'vertexprints.com',
  'studiochroma.in',
  'kapoorpackaging.co',
]);

export function isDeliverableCustomerEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex <= 0) return false;
  const domain = normalized.slice(atIndex + 1);
  if (
    DEMO_DOMAINS.has(domain) ||
    domain.endsWith('.demo') ||
    domain.endsWith('.local') ||
    domain.endsWith('.test')
  ) {
    return false;
  }
  return domain === 'gmail.com';
}

export interface DispatchNotificationParams {
  eventKey: string;
  eventType: string;
  recipientEmail: string;
  subject: string;
  body: string;
  orderId?: string | null;
  draftOrderId?: string | null;
}

export async function attemptSendNotification(
  database: Database,
  eventId: string,
): Promise<typeof notificationEvent.$inferSelect> {
  const [row] = await database
    .select()
    .from(notificationEvent)
    .where(eq(notificationEvent.id, eventId))
    .limit(1);

  if (!row) {
    throw new Error(`Notification "${eventId}" not found.`);
  }

  if (!isDeliverableCustomerEmail(row.recipientEmail)) {
    const [skipped] = await database
      .update(notificationEvent)
      .set({
        status: 'failed',
        attempts: row.attempts + 1,
        lastError: 'Skipped delivery: demo or non-Gmail recipient address.',
      })
      .where(eq(notificationEvent.id, row.id))
      .returning();
    return skipped ?? row;
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.NOTIFICATION_FROM_EMAIL;

  if (!resendApiKey || !fromEmail) {
    const [updated] = await database
      .update(notificationEvent)
      .set({
        status: 'failed',
        attempts: row.attempts + 1,
        lastError:
          'Email provider is not configured (RESEND_API_KEY and NOTIFICATION_FROM_EMAIL are required).',
      })
      .where(eq(notificationEvent.id, row.id))
      .returning();

    return updated ?? row;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [row.recipientEmail],
        subject: row.subject,
        text: row.body,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      const [failedRow] = await database
        .update(notificationEvent)
        .set({
          status: 'failed',
          attempts: row.attempts + 1,
          lastError: `Email provider returned ${res.status}: ${errText.slice(0, 300)}`,
        })
        .where(eq(notificationEvent.id, row.id))
        .returning();
      return failedRow ?? row;
    }

    const [sentRow] = await database
      .update(notificationEvent)
      .set({
        status: 'sent',
        attempts: row.attempts + 1,
        lastError: null,
        sentAt: new Date(),
      })
      .where(eq(notificationEvent.id, row.id))
      .returning();

    return sentRow ?? row;
  } catch (err) {
    const [failedRow] = await database
      .update(notificationEvent)
      .set({
        status: 'failed',
        attempts: row.attempts + 1,
        lastError: err instanceof Error ? err.message : 'Network error sending email.',
      })
      .where(eq(notificationEvent.id, row.id))
      .returning();

    return failedRow ?? row;
  }
}

export async function dispatchNotification(
  database: Database,
  params: DispatchNotificationParams,
): Promise<void> {
  if (!params.recipientEmail || !isDeliverableCustomerEmail(params.recipientEmail)) {
    return;
  }

  const id = `ntf_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
  const inserted = await database
    .insert(notificationEvent)
    .values({
      id,
      eventKey: params.eventKey,
      eventType: params.eventType,
      recipientEmail: params.recipientEmail,
      subject: params.subject,
      body: params.body,
      orderId: params.orderId ?? null,
      draftOrderId: params.draftOrderId ?? null,
      status: 'pending',
      attempts: 0,
    })
    .onConflictDoNothing({ target: notificationEvent.eventKey })
    .returning();

  const created = inserted[0];
  if (!created) {
    // Idempotent: notification for this eventKey was already recorded
    return;
  }

  await attemptSendNotification(database, created.id);
}
