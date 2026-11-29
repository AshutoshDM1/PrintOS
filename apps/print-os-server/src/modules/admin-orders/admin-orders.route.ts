import { randomUUID } from 'node:crypto';
import {
  adminArtworkSignedUrlOutputSchema,
  type AdminDraftSummaryDTO,
  adminListDraftsInputSchema,
  adminListDraftsOutputSchema,
  adminListOrdersInputSchema,
  adminListOrdersOutputSchema,
  type AdminOrderSummaryDTO,
  adminPublishProofInputSchema,
  adminUpdateOrderStatusInputSchema,
  draftIdInputSchema,
  draftOrderSchema,
  type OrderDTO,
  orderIdInputSchema,
  orderSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, type SQL, sql } from 'drizzle-orm';
import {
  artworkUpload,
  customerProfile,
  draftOrder,
  order,
  paymentTransaction,
  proofVersion,
  webhookEvent,
} from '../../db/schema.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import { adminBase } from '../../orpc.js';
import { dispatchNotification } from '../notifications/index.js';
import { ALLOWED_ORDER_TRANSITIONS, isOrderTransitionAllowed } from './order-transitions.js';

function mapOrderRow(row: typeof order.$inferSelect): OrderDTO {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    draftOrderId: row.draftOrderId,
    quoteId: row.quoteId,
    artworkId: row.artworkId,
    artworkFileName: row.artworkFileName,
    productId: row.productId,
    categorySlug: row.categorySlug,
    productSlug: row.productSlug,
    productName: row.productName,
    quantity: row.quantity,
    selectedOptions: row.selectedOptions,
    breakdown: row.breakdown,
    shippingAddress: row.shippingAddress,
    status: row.status,
    paymentProvider: row.paymentProvider,
    providerOrderId: row.providerOrderId,
    paidAt: row.paidAt ? row.paidAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function parseFilterDate(value: string, bound: 'start' | 'end'): Date {
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T${bound === 'start' ? '00:00:00.000' : '23:59:59.999'}Z`
    : value;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    throw new ORPCError('BAD_REQUEST', {
      message: `Invalid ${bound === 'start' ? 'dateFrom' : 'dateTo'} filter value.`,
    });
  }
  return parsed;
}

const listDrafts = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/drafts',
      tags: ['Admin Orders'],
      summary: 'List all customer draft orders for prepress review',
    }),
  )
  .input(adminListDraftsInputSchema)
  .output(adminListDraftsOutputSchema)
  .handler(async ({ context, input }) => {
    const whereClause = input.customerId ? eq(draftOrder.userId, input.customerId) : undefined;
    const drafts = await context.db
      .select()
      .from(draftOrder)
      .where(whereClause)
      .orderBy(desc(draftOrder.createdAt));

    if (drafts.length === 0) return { items: [] };

    const artworkIds = [...new Set(drafts.map((d) => d.artworkId))];
    const userIds = [...new Set(drafts.map((d) => d.userId))];
    const draftIds = drafts.map((d) => d.id);

    const [artworks, proofs, profiles] = await Promise.all([
      context.db.select().from(artworkUpload).where(inArray(artworkUpload.id, artworkIds)),
      context.db
        .select()
        .from(proofVersion)
        .where(inArray(proofVersion.draftOrderId, draftIds))
        .orderBy(desc(proofVersion.versionNumber)),
      context.db
        .select({
          userId: customerProfile.userId,
          fullName: customerProfile.fullName,
          email: customerProfile.email,
        })
        .from(customerProfile)
        .where(inArray(customerProfile.userId, userIds)),
    ]);

    const artworkMap = new Map(artworks.map((a) => [a.id, a]));
    const profileMap = new Map(profiles.map((p) => [p.userId, p]));
    const proofMap = new Map<string, typeof proofs>();
    for (const p of proofs) {
      const list = proofMap.get(p.draftOrderId) ?? [];
      list.push(p);
      proofMap.set(p.draftOrderId, list);
    }

    const items: AdminDraftSummaryDTO[] = drafts.map((draft) => {
      const art = artworkMap.get(draft.artworkId);
      const profile = profileMap.get(draft.userId);
      const draftProofs = (proofMap.get(draft.id) ?? []).map((p) => ({
        id: p.id,
        draftOrderId: p.draftOrderId,
        versionNumber: p.versionNumber,
        status: p.status,
        previewNote: p.previewNote,
        hasProofFile: Boolean(p.storagePath),
        fileName: p.fileName ?? null,
        mimeType: p.mimeType ?? null,
        sizeBytes: p.sizeBytes ?? null,
        actedByUserId: p.actedByUserId,
        actedAt: p.actedAt ? p.actedAt.toISOString() : null,
        changeRequestNote: p.changeRequestNote,
        createdAt: p.createdAt.toISOString(),
      }));
      const latestProof = draftProofs[0] ?? null;

      return {
        id: draft.id,
        userId: draft.userId,
        customerName: profile?.fullName ?? null,
        customerEmail: profile?.email ?? null,
        quoteId: draft.quoteId,
        artworkId: draft.artworkId,
        artworkFileName: art?.fileName ?? 'artwork',
        artworkMimeType: art?.mimeType ?? 'application/octet-stream',
        artworkSizeBytes: art?.sizeBytes ?? 1,
        productId: draft.productId,
        categorySlug: draft.categorySlug,
        productSlug: draft.productSlug,
        productName: draft.productName,
        quantity: draft.quantity,
        selectedOptions: draft.selectedOptions,
        breakdown: draft.breakdown,
        status: draft.status,
        latestProof,
        proofHistory: draftProofs,
        checkoutAllowed: latestProof?.status === 'approved' && latestProof.hasProofFile,
        createdAt: draft.createdAt.toISOString(),
        updatedAt: draft.updatedAt.toISOString(),
      };
    });

    return { items };
  });

const getArtworkSignedUrl = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/drafts/{draftId}/artwork-url',
      tags: ['Admin Orders'],
      summary: 'Generate a short-lived signed URL for private customer artwork',
    }),
  )
  .input(draftIdInputSchema)
  .output(adminArtworkSignedUrlOutputSchema)
  .handler(async ({ context, input }) => {
    const [draft] = await context.db
      .select()
      .from(draftOrder)
      .where(eq(draftOrder.id, input.draftId))
      .limit(1);

    if (!draft) {
      throw new ORPCError('NOT_FOUND', { message: `Draft "${input.draftId}" was not found.` });
    }

    const [artwork] = await context.db
      .select()
      .from(artworkUpload)
      .where(eq(artworkUpload.id, draft.artworkId))
      .limit(1);

    if (!artwork) {
      throw new ORPCError('NOT_FOUND', { message: 'Artwork upload record not found.' });
    }

    const { data, error } = await supabaseAdmin.storage
      .from(artwork.storageBucket)
      .createSignedUrl(artwork.storagePath, 300);

    if (error || !data?.signedUrl) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: error?.message ?? 'Failed to create signed artwork URL.',
      });
    }

    return {
      url: data.signedUrl,
      fileName: artwork.fileName,
      mimeType: artwork.mimeType,
    };
  });

const publishProof = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/drafts/{draftId}/proofs/publish',
      tags: ['Admin Orders'],
      summary: 'Publish a prepress proof as ready for customer approval',
    }),
  )
  .input(adminPublishProofInputSchema)
  .output(draftOrderSchema)
  .handler(async ({ context, input }) => {
    const [draft] = await context.db
      .select()
      .from(draftOrder)
      .where(eq(draftOrder.id, input.draftId))
      .limit(1);

    if (!draft) {
      throw new ORPCError('NOT_FOUND', { message: `Draft "${input.draftId}" was not found.` });
    }

    if (draft.status === 'paid' || draft.status === 'cancelled') {
      throw new ORPCError('BAD_REQUEST', {
        message: `Cannot publish proof for a "${draft.status}" draft.`,
      });
    }

    const [artwork] = await context.db
      .select()
      .from(artworkUpload)
      .where(eq(artworkUpload.id, draft.artworkId))
      .limit(1);

    const artworkFileFields = artwork
      ? {
          storageBucket: artwork.storageBucket,
          storagePath: artwork.storagePath,
          fileName: artwork.fileName,
          mimeType: artwork.mimeType,
          sizeBytes: artwork.sizeBytes,
        }
      : {};

    const existingProofs = await context.db
      .select()
      .from(proofVersion)
      .where(eq(proofVersion.draftOrderId, draft.id))
      .orderBy(desc(proofVersion.versionNumber));

    const latest = existingProofs[0];
    const note =
      input.previewNote?.trim() ||
      'Prepress proof verified and ready for your approval before production.';

    if (latest && latest.status === 'pending') {
      await context.db
        .update(proofVersion)
        .set({ status: 'ready', previewNote: note, ...artworkFileFields })
        .where(eq(proofVersion.id, latest.id));
    } else {
      if (latest && (latest.status === 'approved' || latest.status === 'ready')) {
        await context.db
          .update(proofVersion)
          .set({ status: 'superseded' })
          .where(eq(proofVersion.id, latest.id));
      }

      const nextVersion = (latest?.versionNumber ?? 0) + 1;
      await context.db.insert(proofVersion).values({
        id: `prf_${randomUUID().replaceAll('-', '').slice(0, 16)}`,
        draftOrderId: draft.id,
        versionNumber: nextVersion,
        status: 'ready',
        previewNote: note,
        ...artworkFileFields,
      });
    }

    await context.db
      .update(draftOrder)
      .set({ status: 'proof_ready' })
      .where(eq(draftOrder.id, draft.id));

    const updatedProofs = await context.db
      .select()
      .from(proofVersion)
      .where(eq(proofVersion.draftOrderId, draft.id))
      .orderBy(desc(proofVersion.versionNumber));

    const formatted = updatedProofs.map((p) => ({
      id: p.id,
      draftOrderId: p.draftOrderId,
      versionNumber: p.versionNumber,
      status: p.status,
      previewNote: p.previewNote,
      hasProofFile: Boolean(p.storagePath),
      actedByUserId: p.actedByUserId,
      actedAt: p.actedAt ? p.actedAt.toISOString() : null,
      changeRequestNote: p.changeRequestNote,
      createdAt: p.createdAt.toISOString(),
    }));

    return {
      id: draft.id,
      quoteId: draft.quoteId,
      artworkId: draft.artworkId,
      artworkFileName: artwork?.fileName ?? 'artwork',
      artworkMimeType: artwork?.mimeType ?? 'application/octet-stream',
      artworkSizeBytes: artwork?.sizeBytes ?? 1,
      productId: draft.productId,
      categorySlug: draft.categorySlug,
      productSlug: draft.productSlug,
      productName: draft.productName,
      quantity: draft.quantity,
      selectedOptions: draft.selectedOptions,
      breakdown: draft.breakdown,
      status: 'proof_ready',
      latestProof: formatted[0] ?? null,
      proofHistory: formatted,
      checkoutAllowed: false,
      createdAt: draft.createdAt.toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });

const listOrders = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/orders',
      tags: ['Admin Orders'],
      summary: 'Search, filter, and paginate customer orders',
    }),
  )
  .input(adminListOrdersInputSchema)
  .output(adminListOrdersOutputSchema)
  .handler(async ({ context, input }) => {
    const conditions: SQL[] = [];

    if (input.status) {
      conditions.push(eq(order.status, input.status));
    }

    if (input.customerId) {
      conditions.push(eq(order.userId, input.customerId));
    }

    if (input.categorySlug) {
      conditions.push(eq(order.categorySlug, input.categorySlug));
    }

    if (input.productSlug) {
      conditions.push(eq(order.productSlug, input.productSlug));
    }

    if (input.dateFrom) {
      conditions.push(gte(order.createdAt, parseFilterDate(input.dateFrom, 'start')));
    }

    if (input.dateTo) {
      conditions.push(lte(order.createdAt, parseFilterDate(input.dateTo, 'end')));
    }

    if (input.search) {
      const pattern = `%${input.search}%`;
      const searchCondition = or(
        ilike(order.orderNumber, pattern),
        ilike(order.productName, pattern),
        ilike(order.categorySlug, pattern),
        ilike(order.productSlug, pattern),
        ilike(order.artworkFileName, pattern),
        ilike(customerProfile.fullName, pattern),
        ilike(customerProfile.email, pattern),
        sql`${order.shippingAddress}->>'fullName' ilike ${pattern}`,
        sql`${order.shippingAddress}->>'email' ilike ${pattern}`,
      );
      if (searchCondition) {
        conditions.push(searchCondition);
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (input.page - 1) * input.limit;
    const dir = input.sortOrder === 'asc' ? asc : desc;

    const totalExpr = sql<number>`(${order.breakdown}->>'total')::numeric`;
    const primarySort = (() => {
      switch (input.sortBy) {
        case 'updatedAt':
          return dir(order.updatedAt);
        case 'orderNumber':
          return dir(order.orderNumber);
        case 'total':
          return dir(totalExpr);
        case 'status':
          return dir(order.status);
        default:
          return dir(order.createdAt);
      }
    })();

    const [rows, countResult] = await Promise.all([
      context.db
        .select({
          order,
          customerName: customerProfile.fullName,
          customerEmail: customerProfile.email,
        })
        .from(order)
        .leftJoin(customerProfile, eq(customerProfile.userId, order.userId))
        .where(whereClause)
        .orderBy(primarySort, dir(order.id))
        .limit(input.limit)
        .offset(offset),
      context.db
        .select({ count: sql<number>`count(*)::int` })
        .from(order)
        .leftJoin(customerProfile, eq(customerProfile.userId, order.userId))
        .where(whereClause),
    ]);

    const items: AdminOrderSummaryDTO[] = rows.map((row) => ({
      ...mapOrderRow(row.order),
      userId: row.order.userId,
      customerName: row.customerName ?? null,
      customerEmail: row.customerEmail ?? null,
    }));

    return {
      items,
      total: countResult[0]?.count ?? 0,
      page: input.page,
      limit: input.limit,
    };
  });

const updateOrderStatus = adminBase
  .meta(
    openapi({
      method: 'PATCH',
      path: '/admin/orders/{orderId}/status',
      tags: ['Admin Orders'],
      summary: 'Update order fulfillment status',
    }),
  )
  .input(adminUpdateOrderStatusInputSchema)
  .output(orderSchema)
  .handler(async ({ context, input }) => {
    const [existing] = await context.db
      .select()
      .from(order)
      .where(eq(order.id, input.orderId))
      .limit(1);

    if (!existing) {
      throw new ORPCError('NOT_FOUND', { message: `Order "${input.orderId}" was not found.` });
    }

    if (!isOrderTransitionAllowed(existing.status, input.status)) {
      const allowed = ALLOWED_ORDER_TRANSITIONS[existing.status];
      throw new ORPCError('BAD_REQUEST', {
        message:
          allowed.length > 0
            ? `Cannot transition order from "${existing.status}" to "${input.status}". Allowed next statuses: ${allowed.join(', ')}.`
            : `Order in "${existing.status}" state cannot be transitioned further.`,
      });
    }

    if (existing.status === input.status) {
      return mapOrderRow(existing);
    }

    const [updated] = await context.db
      .update(order)
      .set({ status: input.status })
      .where(eq(order.id, input.orderId))
      .returning();

    if (!updated) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to update order status.' });
    }

    await dispatchNotification(context.db, {
      eventKey: `order_status:${updated.id}:${updated.status}`,
      eventType: `order.${updated.status}`,
      recipientEmail: updated.shippingAddress.email,
      subject: `PrintOS Order ${updated.orderNumber} — ${updated.status.replaceAll('_', ' ')}`,
      body: `Hello ${updated.shippingAddress.fullName},\n\nYour order ${updated.orderNumber} (${updated.productName}) is now "${updated.status.replaceAll('_', ' ')}".\n\nThank you,\nPrintOS`,
      orderId: updated.id,
      draftOrderId: updated.draftOrderId,
    });

    return mapOrderRow(updated);
  });

const confirmTestPayment = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/orders/{orderId}/confirm-test-payment',
      tags: ['Admin Orders'],
      summary: 'Confirm a test_webhook order payment idempotently',
    }),
  )
  .input(orderIdInputSchema)
  .output(orderSchema)
  .handler(async ({ context, input }) => {
    const [existing] = await context.db
      .select()
      .from(order)
      .where(eq(order.id, input.orderId))
      .limit(1);

    if (!existing) {
      throw new ORPCError('NOT_FOUND', { message: `Order "${input.orderId}" was not found.` });
    }

    if (existing.paymentProvider !== 'test_webhook') {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Only test_webhook orders can be confirmed with this action.',
      });
    }

    if (existing.status === 'paid') {
      return mapOrderRow(existing);
    }

    const now = new Date();
    const eventId = `evt_admin_${existing.id}`;

    const [updated] = await context.db.transaction(async (tx) => {
      await tx
        .insert(webhookEvent)
        .values({
          id: eventId,
          provider: existing.paymentProvider,
          eventType: 'payment.captured',
          orderId: existing.id,
        })
        .onConflictDoNothing();

      const rows = await tx
        .update(order)
        .set({ status: 'paid', paidAt: now })
        .where(eq(order.id, existing.id))
        .returning();

      await tx
        .update(draftOrder)
        .set({ status: 'paid' })
        .where(eq(draftOrder.id, existing.draftOrderId));

      await tx
        .update(paymentTransaction)
        .set({
          status: 'captured',
          providerPaymentId: `ppay_test_${randomUUID().slice(0, 8)}`,
        })
        .where(eq(paymentTransaction.orderId, existing.id));

      return rows;
    });

    if (!updated) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to confirm test payment.' });
    }

    await dispatchNotification(context.db, {
      eventKey: `order_paid:${updated.id}`,
      eventType: 'order.paid',
      recipientEmail: updated.shippingAddress.email,
      subject: `Payment confirmed for PrintOS Order ${updated.orderNumber}`,
      body: `Hello ${updated.shippingAddress.fullName},\n\nWe have confirmed your payment for order ${updated.orderNumber} (${updated.productName}). Your job is ready for production.\n\nThank you,\nPrintOS`,
      orderId: updated.id,
      draftOrderId: updated.draftOrderId,
    });

    return mapOrderRow(updated);
  });

export const adminOrders = {
  listDrafts,
  getArtworkSignedUrl,
  publishProof,
  listOrders,
  updateOrderStatus,
  confirmTestPayment,
};
