import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import {
  checkoutSessionSchema,
  draftOrderSchema,
  listOrdersOutputSchema,
  type OrderDTO,
  orderIdInputSchema,
  orderSchema,
  startCheckoutInputSchema,
  verifyRazorpayPaymentInputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import {
  artworkUpload,
  catalogCategory,
  catalogPricingRule,
  catalogProduct,
  catalogProductOptionGroup,
  catalogProductOptionValue,
  customerProfile,
  draftOrder,
  order,
  paymentTransaction,
  proofVersion,
  quoteSnapshot,
} from '../../db/schema.js';
import { authedBase } from '../../orpc.js';
import {
  QUOTE_TTL_MS,
  QuoteValidationError,
  validateAndComputeQuote,
} from '../quote/quote.pricing.js';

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

async function createRazorpayTestOrder(
  amountMinor: number,
  currency: string,
  receipt: string,
): Promise<{ providerOrderId: string; keyId: string } | null> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return null;
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountMinor,
      currency,
      receipt,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new ORPCError('BAD_GATEWAY', {
      message: `Payment provider error: ${errText}`,
    });
  }

  const data = (await res.json()) as { id: string };
  return { providerOrderId: data.id, keyId };
}

const startCheckout = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/orders/checkout',
      tags: ['Orders'],
      summary: 'Validate approved draft and initiate checkout',
    }),
  )
  .input(startCheckoutInputSchema)
  .output(checkoutSessionSchema)
  .handler(async ({ context, input }) => {
    const [profile] = await context.db
      .select({
        companyName: customerProfile.companyName,
        phone: customerProfile.phone,
      })
      .from(customerProfile)
      .where(eq(customerProfile.userId, context.user.id))
      .limit(1);

    if (!profile?.companyName?.trim() || !profile?.phone?.trim()) {
      throw new ORPCError('BAD_REQUEST', {
        message:
          'Please complete your profile with your Company Name and Phone Number before checking out.',
      });
    }

    const [draft] = await context.db
      .select()
      .from(draftOrder)
      .where(and(eq(draftOrder.id, input.draftId), eq(draftOrder.userId, context.user.id)))
      .limit(1);

    if (!draft) {
      throw new ORPCError('NOT_FOUND', {
        message: `Draft order "${input.draftId}" was not found.`,
      });
    }

    if (draft.status === 'paid' || draft.status === 'cancelled') {
      throw new ORPCError('BAD_REQUEST', {
        message: `Draft order is already "${draft.status}" and cannot be checked out again.`,
      });
    }

    const [latestProof] = await context.db
      .select()
      .from(proofVersion)
      .where(eq(proofVersion.draftOrderId, draft.id))
      .orderBy(desc(proofVersion.versionNumber))
      .limit(1);

    if (latestProof?.status !== 'approved' || !latestProof.storagePath) {
      throw new ORPCError('BAD_REQUEST', {
        message:
          'Checkout is blocked until the latest proof version with an attached file is approved.',
      });
    }

    const [quote] = await context.db
      .select()
      .from(quoteSnapshot)
      .where(eq(quoteSnapshot.id, draft.quoteId))
      .limit(1);

    if (!quote) {
      throw new ORPCError('BAD_REQUEST', {
        message:
          'The quote for this draft could not be found. Please create a fresh quote to continue.',
      });
    }

    // Revalidate current product & options pricing to ensure no silent price drift
    const [product] = await context.db
      .select()
      .from(catalogProduct)
      .where(eq(catalogProduct.id, draft.productId))
      .limit(1);

    if (!product || product.status !== 'active') {
      throw new ORPCError('BAD_REQUEST', {
        message: `Product "${draft.productName}" is no longer available for ordering.`,
      });
    }

    const [groups, pricingRules] = await Promise.all([
      context.db
        .select()
        .from(catalogProductOptionGroup)
        .where(eq(catalogProductOptionGroup.productId, product.id))
        .orderBy(asc(catalogProductOptionGroup.sortOrder)),
      context.db
        .select()
        .from(catalogPricingRule)
        .where(eq(catalogPricingRule.productId, product.id))
        .limit(1),
    ]);
    const pricingRule = pricingRules[0] ?? null;

    const groupIds = groups.map((g) => g.id);
    const values =
      groupIds.length > 0
        ? await context.db
            .select()
            .from(catalogProductOptionValue)
            .where(inArray(catalogProductOptionValue.groupId, groupIds))
        : [];

    const selectedRecord: Record<string, string> = {};
    for (const opt of draft.selectedOptions) {
      selectedRecord[opt.groupKey] = opt.value;
    }

    try {
      const recomputed = validateAndComputeQuote(
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          status: product.status,
          isSampleData: product.isSampleData,
          minQuantity: product.minQuantity,
          maxQuantity: product.maxQuantity,
          optionGroups: groups.map((g) => ({
            key: g.key,
            label: g.label,
            required: g.required,
            values: values
              .filter((v) => v.groupId === g.id)
              .map((v) => ({ value: v.value, label: v.label })),
          })),
          pricingRule,
        },
        selectedRecord,
        draft.quantity,
      );

      if (recomputed.breakdown.total !== draft.breakdown.total) {
        throw new ORPCError('BAD_REQUEST', {
          message:
            'Product pricing has changed since this draft was created. Please re-quote before checkout.',
        });
      }
    } catch (err) {
      if (err instanceof ORPCError) throw err;
      if (err instanceof QuoteValidationError) {
        throw new ORPCError('BAD_REQUEST', { message: err.message });
      }
      throw err;
    }

    const [artwork] = await context.db
      .select({ fileName: artworkUpload.fileName })
      .from(artworkUpload)
      .where(and(eq(artworkUpload.id, draft.artworkId), eq(artworkUpload.userId, context.user.id)))
      .limit(1);

    const orderId = `ord_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
    const orderNumber = `POS-${new Date().getFullYear()}-${randomUUID().slice(0, 6).toUpperCase()}`;
    const amountMinor = Math.round(draft.breakdown.total * 100);

    const razorpay = await createRazorpayTestOrder(
      amountMinor,
      draft.breakdown.currency,
      orderNumber,
    );

    const paymentMode = razorpay ? ('razorpay_test' as const) : ('test_webhook' as const);
    const providerOrderId =
      razorpay?.providerOrderId ?? `pord_${randomUUID().replaceAll('-', '').slice(0, 16)}`;

    const [createdOrder] = await context.db
      .insert(order)
      .values({
        id: orderId,
        orderNumber,
        userId: context.user.id,
        draftOrderId: draft.id,
        quoteId: draft.quoteId,
        artworkId: draft.artworkId,
        artworkFileName: artwork?.fileName ?? 'artwork',
        productId: draft.productId,
        categorySlug: draft.categorySlug,
        productSlug: draft.productSlug,
        productName: draft.productName,
        quantity: draft.quantity,
        selectedOptions: draft.selectedOptions,
        breakdown: draft.breakdown,
        shippingAddress: input.shippingAddress,
        status: 'awaiting_payment',
        paymentProvider: paymentMode,
        providerOrderId,
      })
      .returning();

    if (!createdOrder) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to create order.' });
    }

    await context.db.insert(paymentTransaction).values({
      id: `pay_${randomUUID().replaceAll('-', '').slice(0, 16)}`,
      orderId: createdOrder.id,
      provider: paymentMode,
      providerOrderId,
      amount: amountMinor,
      currency: draft.breakdown.currency,
      status: 'created',
    });

    return {
      order: mapOrderRow(createdOrder),
      paymentMode,
      providerOrderId,
      amount: draft.breakdown.total,
      currency: draft.breakdown.currency,
      razorpayKeyId: razorpay?.keyId ?? null,
    };
  });

const listOrders = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/orders',
      tags: ['Orders'],
      summary: 'List signed-in customer orders',
    }),
  )
  .output(listOrdersOutputSchema)
  .handler(async ({ context }) => {
    const rows = await context.db
      .select()
      .from(order)
      .where(eq(order.userId, context.user.id))
      .orderBy(desc(order.createdAt));

    return {
      items: rows.map(mapOrderRow),
    };
  });

const getOrder = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/orders/{orderId}',
      tags: ['Orders'],
      summary: 'Get order details for signed-in customer',
    }),
  )
  .input(orderIdInputSchema)
  .output(orderSchema)
  .handler(async ({ context, input }) => {
    const [row] = await context.db
      .select()
      .from(order)
      .where(and(eq(order.id, input.orderId), eq(order.userId, context.user.id)))
      .limit(1);

    if (!row) {
      throw new ORPCError('NOT_FOUND', { message: `Order "${input.orderId}" was not found.` });
    }

    return mapOrderRow(row);
  });

const reorder = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/orders/{orderId}/reorder',
      tags: ['Orders'],
      summary: 'Create a new draft order from an existing order after revalidation',
    }),
  )
  .input(orderIdInputSchema)
  .output(draftOrderSchema)
  .handler(async ({ context, input }) => {
    const [existingOrder] = await context.db
      .select()
      .from(order)
      .where(and(eq(order.id, input.orderId), eq(order.userId, context.user.id)))
      .limit(1);

    if (!existingOrder) {
      throw new ORPCError('NOT_FOUND', { message: `Order "${input.orderId}" was not found.` });
    }

    const [category] = await context.db
      .select()
      .from(catalogCategory)
      .where(eq(catalogCategory.slug, existingOrder.categorySlug))
      .limit(1);

    if (!category || category.status !== 'active') {
      throw new ORPCError('BAD_REQUEST', {
        message: 'This product division is no longer active for reordering.',
      });
    }

    const [product] = await context.db
      .select()
      .from(catalogProduct)
      .where(eq(catalogProduct.id, existingOrder.productId))
      .limit(1);

    if (!product || product.status !== 'active') {
      throw new ORPCError('BAD_REQUEST', {
        message: `Product "${existingOrder.productName}" is no longer active for reordering.`,
      });
    }

    const [groups, pricingRules] = await Promise.all([
      context.db
        .select()
        .from(catalogProductOptionGroup)
        .where(eq(catalogProductOptionGroup.productId, product.id))
        .orderBy(asc(catalogProductOptionGroup.sortOrder)),
      context.db
        .select()
        .from(catalogPricingRule)
        .where(eq(catalogPricingRule.productId, product.id))
        .limit(1),
    ]);
    const pricingRule = pricingRules[0] ?? null;

    const groupIds = groups.map((g) => g.id);
    const values =
      groupIds.length > 0
        ? await context.db
            .select()
            .from(catalogProductOptionValue)
            .where(inArray(catalogProductOptionValue.groupId, groupIds))
        : [];

    const selectedRecord: Record<string, string> = {};
    for (const opt of existingOrder.selectedOptions) {
      selectedRecord[opt.groupKey] = opt.value;
    }

    let computed;
    try {
      computed = validateAndComputeQuote(
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          status: product.status,
          isSampleData: product.isSampleData,
          minQuantity: product.minQuantity,
          maxQuantity: product.maxQuantity,
          optionGroups: groups.map((g) => ({
            key: g.key,
            label: g.label,
            required: g.required,
            values: values
              .filter((v) => v.groupId === g.id)
              .map((v) => ({ value: v.value, label: v.label })),
          })),
          pricingRule,
        },
        selectedRecord,
        existingOrder.quantity,
      );
    } catch (err) {
      if (err instanceof QuoteValidationError) {
        throw new ORPCError('BAD_REQUEST', { message: err.message });
      }
      throw err;
    }

    const [artwork] = await context.db
      .select()
      .from(artworkUpload)
      .where(
        and(
          eq(artworkUpload.id, existingOrder.artworkId),
          eq(artworkUpload.userId, context.user.id),
        ),
      )
      .limit(1);

    if (!artwork) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Original artwork file is no longer available for reorder.',
      });
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + QUOTE_TTL_MS);
    const quoteId = `qt_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
    const newDraftId = `drf_${randomUUID().replaceAll('-', '').slice(0, 16)}`;
    const newProofId = `prf_${randomUUID().replaceAll('-', '').slice(0, 16)}`;

    await context.db.insert(quoteSnapshot).values({
      id: quoteId,
      productId: product.id,
      categorySlug: category.slug,
      productSlug: product.slug,
      productName: product.name,
      quantity: existingOrder.quantity,
      selectedOptions: computed.selectedOptions,
      breakdown: computed.breakdown,
      expiresAt,
      createdAt: now,
    });

    const [createdDraft] = await context.db
      .insert(draftOrder)
      .values({
        id: newDraftId,
        userId: context.user.id,
        quoteId,
        artworkId: artwork.id,
        productId: product.id,
        categorySlug: category.slug,
        productSlug: product.slug,
        productName: product.name,
        quantity: existingOrder.quantity,
        selectedOptions: computed.selectedOptions,
        breakdown: computed.breakdown,
        status: 'pending_proof',
      })
      .returning();

    const [createdProof] = await context.db
      .insert(proofVersion)
      .values({
        id: newProofId,
        draftOrderId: newDraftId,
        versionNumber: 1,
        status: 'pending',
        previewNote:
          'Reorder draft created with revalidated options & pricing. Awaiting prepress proof confirmation.',
      })
      .returning();

    if (!createdDraft || !createdProof) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to create reorder draft.' });
    }

    const formattedProof = {
      id: createdProof.id,
      draftOrderId: createdProof.draftOrderId,
      versionNumber: createdProof.versionNumber,
      status: createdProof.status,
      previewNote: createdProof.previewNote,
      hasProofFile: false,
      actedByUserId: null,
      actedAt: null,
      changeRequestNote: null,
      createdAt: createdProof.createdAt.toISOString(),
    };

    return {
      id: createdDraft.id,
      quoteId,
      artworkId: artwork.id,
      artworkFileName: artwork.fileName,
      artworkMimeType: artwork.mimeType,
      artworkSizeBytes: artwork.sizeBytes,
      productId: createdDraft.productId,
      categorySlug: createdDraft.categorySlug,
      productSlug: createdDraft.productSlug,
      productName: createdDraft.productName,
      quantity: createdDraft.quantity,
      selectedOptions: createdDraft.selectedOptions,
      breakdown: createdDraft.breakdown,
      status: createdDraft.status,
      latestProof: formattedProof,
      proofHistory: [formattedProof],
      checkoutAllowed: false,
      createdAt: createdDraft.createdAt.toISOString(),
      updatedAt: createdDraft.updatedAt.toISOString(),
    };
  });

const verifyPayment = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/orders/{orderId}/verify-payment',
      tags: ['Orders'],
      summary: 'Verify Razorpay payment signature and mark the order as paid',
    }),
  )
  .input(verifyRazorpayPaymentInputSchema)
  .output(orderSchema)
  .handler(async ({ context, input }) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Razorpay secret key is not configured on the server.',
      });
    }

    const [existingOrder] = await context.db
      .select()
      .from(order)
      .where(and(eq(order.id, input.orderId), eq(order.userId, context.user.id)))
      .limit(1);

    if (!existingOrder) {
      throw new ORPCError('NOT_FOUND', { message: `Order "${input.orderId}" was not found.` });
    }

    if (existingOrder.status === 'paid') {
      return mapOrderRow(existingOrder);
    }

    if (existingOrder.providerOrderId !== input.razorpayOrderId) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Razorpay order ID does not match this order.',
      });
    }

    const expected = createHmac('sha256', keySecret)
      .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
      .digest('hex');
    const provided = input.razorpaySignature.trim();
    if (
      expected.length !== provided.length ||
      !timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(provided, 'utf8'))
    ) {
      throw new ORPCError('BAD_REQUEST', {
        message: 'Invalid Razorpay payment signature.',
      });
    }

    const now = new Date();
    const updatedOrder = await context.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(order)
        .set({ status: 'paid', paidAt: now })
        .where(eq(order.id, existingOrder.id))
        .returning();

      await tx
        .update(draftOrder)
        .set({ status: 'paid' })
        .where(eq(draftOrder.id, existingOrder.draftOrderId));

      await tx
        .update(paymentTransaction)
        .set({
          status: 'captured',
          providerPaymentId: input.razorpayPaymentId,
        })
        .where(eq(paymentTransaction.orderId, existingOrder.id));

      return updated ?? existingOrder;
    });

    return mapOrderRow(updatedOrder);
  });

export const orders = {
  startCheckout,
  verifyPayment,
  listOrders,
  getOrder,
  reorder,
};
