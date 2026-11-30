import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { draftOrder, order, paymentTransaction, webhookEvent } from '../../db/schema.js';

interface WebhookPayload {
  eventId: string;
  eventType: 'payment.captured' | 'payment.failed';
  providerOrderId: string;
  providerPaymentId?: string;
}

interface RazorpayWebhookBody {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
  };
}

function normalizeWebhookPayload(
  raw: Record<string, unknown>,
  headers: Request['headers'],
): WebhookPayload | null {
  if (
    typeof raw.eventId === 'string' &&
    (raw.eventType === 'payment.captured' || raw.eventType === 'payment.failed') &&
    typeof raw.providerOrderId === 'string'
  ) {
    return {
      eventId: raw.eventId,
      eventType: raw.eventType,
      providerOrderId: raw.providerOrderId,
      ...(typeof raw.providerPaymentId === 'string'
        ? { providerPaymentId: raw.providerPaymentId }
        : {}),
    };
  }

  const rzp = raw as unknown as RazorpayWebhookBody;
  const paymentEntity = rzp.payload?.payment?.entity;
  const rzpOrderId = paymentEntity?.order_id;
  if (
    (rzp.event === 'payment.captured' || rzp.event === 'payment.failed') &&
    typeof rzpOrderId === 'string' &&
    rzpOrderId.length > 0
  ) {
    const headerEventId = headers['x-razorpay-event-id'];
    const eventId =
      typeof headerEventId === 'string' && headerEventId.trim()
        ? headerEventId.trim()
        : `rzp_${rzp.event}_${paymentEntity?.id ?? rzpOrderId}`;
    return {
      eventId,
      eventType: rzp.event,
      providerOrderId: rzpOrderId,
      ...(typeof paymentEntity?.id === 'string' ? { providerPaymentId: paymentEntity.id } : {}),
    };
  }

  return null;
}

function verifySignature(rawBody: Buffer, signatureHeader: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  const provided = signatureHeader.trim();
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(provided, 'utf8'));
}

export async function handlePaymentWebhook(req: Request, res: Response) {
  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET || process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    res.status(500).json({ error: 'Payment webhook secret is not configured on the server.' });
    return;
  }

  const signature =
    (req.headers['x-printos-signature'] as string | undefined) ??
    (req.headers['x-razorpay-signature'] as string | undefined);

  if (!signature || !Buffer.isBuffer(req.body)) {
    res.status(400).json({ error: 'Missing webhook signature or raw payload.' });
    return;
  }

  if (!verifySignature(req.body, signature, webhookSecret)) {
    res.status(401).json({ error: 'Invalid webhook signature.' });
    return;
  }

  let payload: WebhookPayload | null = null;
  try {
    const rawJson = JSON.parse(req.body.toString('utf8')) as Record<string, unknown>;
    payload = normalizeWebhookPayload(rawJson, req.headers);
  } catch {
    res.status(400).json({ error: 'Invalid JSON webhook body.' });
    return;
  }

  if (!payload) {
    res.status(400).json({ error: 'Missing required webhook fields.' });
    return;
  }

  // Idempotency check: duplicate deliveries do not duplicate side effects
  const [existingEvent] = await db
    .select({ id: webhookEvent.id })
    .from(webhookEvent)
    .where(eq(webhookEvent.id, payload.eventId))
    .limit(1);

  if (existingEvent) {
    res.status(200).json({ received: true, duplicate: true });
    return;
  }

  const [targetOrder] = await db
    .select()
    .from(order)
    .where(eq(order.providerOrderId, payload.providerOrderId))
    .limit(1);

  if (!targetOrder) {
    res.status(404).json({ error: 'Order not found for providerOrderId.' });
    return;
  }

  await db.transaction(async (tx) => {
    await tx.insert(webhookEvent).values({
      id: payload.eventId,
      provider: targetOrder.paymentProvider,
      eventType: payload.eventType,
      orderId: targetOrder.id,
    });

    if (payload.eventType === 'payment.captured' && targetOrder.status !== 'paid') {
      const now = new Date();
      await tx
        .update(order)
        .set({ status: 'paid', paidAt: now })
        .where(eq(order.id, targetOrder.id));

      await tx
        .update(draftOrder)
        .set({ status: 'paid' })
        .where(eq(draftOrder.id, targetOrder.draftOrderId));

      await tx
        .update(paymentTransaction)
        .set({
          status: 'captured',
          providerPaymentId: payload.providerPaymentId ?? null,
        })
        .where(eq(paymentTransaction.orderId, targetOrder.id));
    } else if (
      payload.eventType === 'payment.failed' &&
      targetOrder.status === 'awaiting_payment'
    ) {
      await tx.update(order).set({ status: 'payment_failed' }).where(eq(order.id, targetOrder.id));

      await tx
        .update(paymentTransaction)
        .set({ status: 'failed' })
        .where(eq(paymentTransaction.orderId, targetOrder.id));
    }
  });

  res.status(200).json({ received: true, duplicate: false, orderId: targetOrder.id });
}
