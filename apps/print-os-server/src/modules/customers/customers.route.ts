import {
  addCustomerNoteInputSchema,
  customerIdInputSchema,
  customerDetailSchema,
  customerNoteSchema,
  listCustomersInputSchema,
  listCustomersOutputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import {
  customerAddress,
  customerNote,
  customerProfile,
  draftOrder,
  order,
  proofVersion,
} from '../../db/schema.js';
import { adminBase } from '../../orpc.js';

const list = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/customers',
      tags: ['Customers'],
      summary: 'List customers',
      description: 'Searchable, paginated list of customers. Admin only.',
    }),
  )
  .input(listCustomersInputSchema)
  .output(listCustomersOutputSchema)
  .handler(async ({ context, input }) => {
    const offset = (input.page - 1) * input.limit;
    const searchPattern = input.search ? `%${input.search}%` : null;

    const whereClause = searchPattern
      ? or(
          ilike(customerProfile.fullName, searchPattern),
          ilike(customerProfile.email, searchPattern),
          ilike(customerProfile.companyName, searchPattern),
          ilike(customerProfile.phone, searchPattern),
        )
      : undefined;

    const [rows, countResult] = await Promise.all([
      context.db
        .select()
        .from(customerProfile)
        .where(whereClause)
        .orderBy(desc(customerProfile.createdAt))
        .limit(input.limit)
        .offset(offset),
      context.db
        .select({ count: sql<number>`count(*)::int` })
        .from(customerProfile)
        .where(whereClause),
    ]);

    return {
      items: rows.map((row) => ({
        userId: row.userId,
        email: row.email,
        name: row.fullName,
        fullName: row.fullName,
        companyName: row.companyName ?? null,
        phone: row.phone ?? null,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      })),
      total: countResult[0]?.count ?? 0,
      page: input.page,
      limit: input.limit,
    };
  });

const getById = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/customers/{id}',
      tags: ['Customers'],
      summary: 'Get customer detail',
      description: 'Get customer profile, addresses, and staff notes. Admin only.',
    }),
  )
  .input(customerIdInputSchema)
  .output(customerDetailSchema)
  .handler(async ({ context, input }) => {
    const [profile] = await context.db
      .select()
      .from(customerProfile)
      .where(eq(customerProfile.userId, input.id))
      .limit(1);

    if (!profile) {
      throw new ORPCError('NOT_FOUND', { message: 'Customer not found' });
    }

    const [addresses, notes, orders, drafts] = await Promise.all([
      context.db.select().from(customerAddress).where(eq(customerAddress.userId, input.id)),
      context.db
        .select({
          id: customerNote.id,
          userId: customerNote.userId,
          note: customerNote.note,
          createdBy: customerNote.createdBy,
          createdByName: customerProfile.fullName,
          createdAt: customerNote.createdAt,
          updatedAt: customerNote.updatedAt,
        })
        .from(customerNote)
        .leftJoin(customerProfile, eq(customerProfile.userId, customerNote.createdBy))
        .where(eq(customerNote.userId, input.id))
        .orderBy(desc(customerNote.createdAt)),
      context.db
        .select()
        .from(order)
        .where(eq(order.userId, input.id))
        .orderBy(desc(order.createdAt), desc(order.id)),
      context.db
        .select()
        .from(draftOrder)
        .where(eq(draftOrder.userId, input.id))
        .orderBy(desc(draftOrder.updatedAt), desc(draftOrder.id)),
    ]);

    const draftIds = drafts.map((d) => d.id);
    const latestProofByDraftId = new Map<
      string,
      { status: typeof proofVersion.$inferSelect.status; versionNumber: number }
    >();

    if (draftIds.length > 0) {
      const proofs = await context.db
        .select({
          draftOrderId: proofVersion.draftOrderId,
          status: proofVersion.status,
          versionNumber: proofVersion.versionNumber,
        })
        .from(proofVersion)
        .where(inArray(proofVersion.draftOrderId, draftIds))
        .orderBy(desc(proofVersion.versionNumber));

      for (const p of proofs) {
        if (!latestProofByDraftId.has(p.draftOrderId)) {
          latestProofByDraftId.set(p.draftOrderId, {
            status: p.status,
            versionNumber: p.versionNumber,
          });
        }
      }
    }

    const paidOrders = orders.filter(
      (o) =>
        o.status === 'paid' ||
        o.status === 'in_production' ||
        o.status === 'shipped' ||
        o.status === 'completed',
    );
    const totalSpent = paidOrders.reduce((sum, o) => sum + (o.breakdown?.total ?? 0), 0);
    const currency = orders[0]?.breakdown?.currency ?? drafts[0]?.breakdown?.currency ?? 'INR';

    return {
      userId: profile.userId,
      email: profile.email,
      name: profile.fullName,
      fullName: profile.fullName,
      companyName: profile.companyName ?? null,
      phone: profile.phone ?? null,
      createdAt: profile.createdAt.toISOString(),
      updatedAt: profile.updatedAt.toISOString(),
      addresses: addresses.map((addr) => ({
        id: addr.id,
        userId: addr.userId,
        label: addr.label,
        line1: addr.line1,
        line2: addr.line2 ?? null,
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
        country: addr.country,
        isDefault: addr.isDefault,
      })),
      notes: notes.map((n) => ({
        id: n.id,
        userId: n.userId,
        note: n.note,
        createdBy: n.createdBy,
        createdByName: n.createdByName ?? null,
        createdAt: n.createdAt.toISOString(),
        updatedAt: n.updatedAt.toISOString(),
      })),
      orders: orders.map((ord) => ({
        id: ord.id,
        orderNumber: ord.orderNumber,
        draftOrderId: ord.draftOrderId,
        productName: ord.productName,
        categorySlug: ord.categorySlug,
        productSlug: ord.productSlug,
        quantity: ord.quantity,
        total: ord.breakdown.total,
        currency: ord.breakdown.currency,
        status: ord.status,
        paymentProvider: ord.paymentProvider,
        paidAt: ord.paidAt ? ord.paidAt.toISOString() : null,
        createdAt: ord.createdAt.toISOString(),
      })),
      drafts: drafts.map((d) => {
        const latestProof = latestProofByDraftId.get(d.id);
        return {
          id: d.id,
          productName: d.productName,
          categorySlug: d.categorySlug,
          productSlug: d.productSlug,
          quantity: d.quantity,
          total: d.breakdown.total,
          currency: d.breakdown.currency,
          status: d.status,
          latestProofStatus: latestProof?.status ?? null,
          latestProofVersion: latestProof?.versionNumber ?? null,
          createdAt: d.createdAt.toISOString(),
          updatedAt: d.updatedAt.toISOString(),
        };
      }),
      orderStats: {
        totalOrders: orders.length,
        totalDrafts: drafts.length,
        totalSpent,
        currency,
      },
    };
  });

const addNote = adminBase
  .meta(
    openapi({
      method: 'POST',
      path: '/admin/customers/{id}/notes',
      tags: ['Customers'],
      summary: 'Add staff note',
      description: 'Add a private staff note to a customer record. Admin only.',
    }),
  )
  .input(addCustomerNoteInputSchema)
  .output(customerNoteSchema)
  .handler(async ({ context, input }) => {
    const [existingCustomer] = await context.db
      .select({ userId: customerProfile.userId })
      .from(customerProfile)
      .where(eq(customerProfile.userId, input.id))
      .limit(1);

    if (!existingCustomer) {
      throw new ORPCError('NOT_FOUND', { message: 'Customer not found' });
    }

    const [created] = await context.db
      .insert(customerNote)
      .values({
        id: randomUUID(),
        userId: input.id,
        note: input.note,
        createdBy: context.session.user.id,
      })
      .returning();

    return {
      id: created.id,
      userId: created.userId,
      note: created.note,
      createdBy: created.createdBy,
      createdByName: context.session.user.name ?? null,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  });

export const customers = {
  list,
  getById,
  addNote,
};
