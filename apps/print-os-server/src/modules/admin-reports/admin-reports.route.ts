import {
  adminOverviewInputSchema,
  adminOverviewOutputSchema,
  type ArchivedJobItemDTO,
  type OrderStatus,
  searchArchiveInputSchema,
  searchArchiveOutputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, type SQL, sql } from 'drizzle-orm';
import { customerProfile, order, productionArtifact, proofVersion } from '../../db/schema.js';
import { adminBase } from '../../orpc.js';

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

const PAID_OR_FULFILLED = new Set<OrderStatus>(['paid', 'in_production', 'shipped', 'completed']);

const getOverview = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/reports/overview',
      tags: ['Admin Reports'],
      summary: 'Get backend-derived PrintOS revenue, throughput, and status ageing metrics',
    }),
  )
  .input(adminOverviewInputSchema)
  .output(adminOverviewOutputSchema)
  .handler(async ({ context, input }) => {
    const conditions: SQL[] = [];
    if (input.dateFrom) {
      conditions.push(gte(order.createdAt, parseFilterDate(input.dateFrom, 'start')));
    }
    if (input.dateTo) {
      conditions.push(lte(order.createdAt, parseFilterDate(input.dateTo, 'end')));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const rows = await context.db
      .select()
      .from(order)
      .where(whereClause)
      .orderBy(asc(order.createdAt));

    const currency = rows[0]?.breakdown?.currency ?? 'INR';
    let paidOrders = 0;
    let inProductionOrders = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;
    let totalRevenue = 0;

    const byCategoryMap = new Map<string, { orderCount: number; revenue: number }>();
    const byStatusMap = new Map<OrderStatus, { count: number; oldestOrderAt: Date | null }>();
    const dailyMap = new Map<string, { orders: number; revenue: number }>();

    for (const row of rows) {
      const amount = row.breakdown?.total ?? 0;
      const isPaid = PAID_OR_FULFILLED.has(row.status);
      if (isPaid) {
        paidOrders += 1;
        totalRevenue += amount;
      }
      if (row.status === 'in_production') inProductionOrders += 1;
      if (row.status === 'completed') completedOrders += 1;
      if (row.status === 'cancelled') cancelledOrders += 1;

      const catEntry = byCategoryMap.get(row.categorySlug) ?? { orderCount: 0, revenue: 0 };
      catEntry.orderCount += 1;
      if (isPaid) catEntry.revenue += amount;
      byCategoryMap.set(row.categorySlug, catEntry);

      const statusEntry = byStatusMap.get(row.status) ?? { count: 0, oldestOrderAt: null };
      statusEntry.count += 1;
      if (!statusEntry.oldestOrderAt || row.createdAt < statusEntry.oldestOrderAt) {
        statusEntry.oldestOrderAt = row.createdAt;
      }
      byStatusMap.set(row.status, statusEntry);

      const dayKey = row.createdAt.toISOString().slice(0, 10);
      const dayEntry = dailyMap.get(dayKey) ?? { orders: 0, revenue: 0 };
      dayEntry.orders += 1;
      if (isPaid) dayEntry.revenue += amount;
      dailyMap.set(dayKey, dayEntry);
    }

    const round2 = (n: number) => Math.round(n * 100) / 100;

    return {
      dateRange: {
        dateFrom: input.dateFrom ?? null,
        dateTo: input.dateTo ?? null,
      },
      currency,
      totals: {
        totalOrders: rows.length,
        paidOrders,
        inProductionOrders,
        completedOrders,
        cancelledOrders,
        totalRevenue: round2(totalRevenue),
        averageOrderValue: paidOrders > 0 ? round2(totalRevenue / paidOrders) : 0,
      },
      byCategory: Array.from(byCategoryMap.entries())
        .map(([categorySlug, stats]) => ({
          categorySlug,
          orderCount: stats.orderCount,
          revenue: round2(stats.revenue),
        }))
        .sort((a, b) => b.orderCount - a.orderCount),
      byStatus: Array.from(byStatusMap.entries()).map(([status, stats]) => ({
        status,
        count: stats.count,
        oldestOrderAt: stats.oldestOrderAt ? stats.oldestOrderAt.toISOString() : null,
      })),
      dailySeries: Array.from(dailyMap.entries()).map(([date, stats]) => ({
        date,
        orders: stats.orders,
        revenue: round2(stats.revenue),
      })),
    };
  });

const searchArchive = adminBase
  .meta(
    openapi({
      method: 'GET',
      path: '/admin/reports/archive',
      tags: ['Admin Reports'],
      summary:
        'Search completed jobs with retained snapshots, approved proofs, and production files',
    }),
  )
  .input(searchArchiveInputSchema)
  .output(searchArchiveOutputSchema)
  .handler(async ({ context, input }) => {
    const conditions: SQL[] = [eq(order.status, 'completed')];

    if (input.categorySlug) {
      conditions.push(eq(order.categorySlug, input.categorySlug));
    }
    if (input.dateFrom) {
      conditions.push(gte(order.updatedAt, parseFilterDate(input.dateFrom, 'start')));
    }
    if (input.dateTo) {
      conditions.push(lte(order.updatedAt, parseFilterDate(input.dateTo, 'end')));
    }
    if (input.search) {
      const pattern = `%${input.search}%`;
      const searchCond = or(
        ilike(order.orderNumber, pattern),
        ilike(order.productName, pattern),
        ilike(order.categorySlug, pattern),
        ilike(order.artworkFileName, pattern),
        ilike(customerProfile.fullName, pattern),
        ilike(customerProfile.email, pattern),
        sql`${order.shippingAddress}->>'fullName' ilike ${pattern}`,
      );
      if (searchCond) conditions.push(searchCond);
    }

    const whereClause = and(...conditions);
    const offset = (input.page - 1) * input.limit;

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
        .orderBy(desc(order.updatedAt), desc(order.id))
        .limit(input.limit)
        .offset(offset),
      context.db
        .select({ count: sql<number>`count(*)::int` })
        .from(order)
        .leftJoin(customerProfile, eq(customerProfile.userId, order.userId))
        .where(whereClause),
    ]);

    const orderIds = rows.map((r) => r.order.id);
    const draftIds = [...new Set(rows.map((r) => r.order.draftOrderId))];

    const [proofs, artifactCounts] = await Promise.all([
      draftIds.length > 0
        ? context.db
            .select()
            .from(proofVersion)
            .where(
              and(
                inArray(proofVersion.draftOrderId, draftIds),
                eq(proofVersion.status, 'approved'),
              ),
            )
            .orderBy(desc(proofVersion.versionNumber))
        : [],
      orderIds.length > 0
        ? context.db
            .select({
              orderId: productionArtifact.orderId,
              count: sql<number>`count(*)::int`,
            })
            .from(productionArtifact)
            .where(inArray(productionArtifact.orderId, orderIds))
            .groupBy(productionArtifact.orderId)
        : [],
    ]);

    const proofByDraft = new Map<string, (typeof proofs)[number]>();
    for (const p of proofs) {
      if (!proofByDraft.has(p.draftOrderId)) {
        proofByDraft.set(p.draftOrderId, p);
      }
    }
    const artifactCountByOrder = new Map(artifactCounts.map((a) => [a.orderId, a.count]));

    const items: ArchivedJobItemDTO[] = rows.map((r) => {
      const approvedProof = proofByDraft.get(r.order.draftOrderId);
      return {
        id: r.order.id,
        orderNumber: r.order.orderNumber,
        userId: r.order.userId,
        customerName: r.customerName ?? null,
        customerEmail: r.customerEmail ?? null,
        draftOrderId: r.order.draftOrderId,
        productId: r.order.productId,
        categorySlug: r.order.categorySlug,
        productSlug: r.order.productSlug,
        productName: r.order.productName,
        quantity: r.order.quantity,
        artworkFileName: r.order.artworkFileName,
        selectedOptions: r.order.selectedOptions,
        breakdown: r.order.breakdown,
        shippingAddress: r.order.shippingAddress,
        approvedProofVersionNumber: approvedProof?.versionNumber ?? null,
        approvedProofFileName: approvedProof?.fileName ?? null,
        productionArtifactCount: artifactCountByOrder.get(r.order.id) ?? 0,
        completedAt: r.order.updatedAt.toISOString(),
        createdAt: r.order.createdAt.toISOString(),
      };
    });

    return {
      items,
      total: countResult[0]?.count ?? 0,
      page: input.page,
      limit: input.limit,
    };
  });

export const adminReports = {
  getOverview,
  searchArchive,
};
