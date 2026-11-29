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

  let payload: WebhookPayload;
  try {
    payload = JSON.parse(req.body.toString('utf8')) as WebhookPayload;
  } catch {
    res.status(400).json({ error: 'Invalid JSON webhook body.' });
    return;
  }

  if (!payload.eventId || !payload.eventType || !payload.providerOrderId) {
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
