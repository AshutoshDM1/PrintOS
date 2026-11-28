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
import { desc, eq, ilike, or, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { customerAddress, customerNote, customerProfile, user } from '../../db/schema.js';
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
          ilike(user.name, searchPattern),
          ilike(user.email, searchPattern),
          ilike(customerProfile.companyName, searchPattern),
          ilike(customerProfile.phone, searchPattern),
        )
      : undefined;

    const [rows, countResult] = await Promise.all([
      context.db
        .select({
          userId: user.id,
          email: user.email,
          name: user.name,
          fullName: sql<string>`coalesce(${customerProfile.fullName}, ${user.name})`,
          companyName: customerProfile.companyName,
          phone: customerProfile.phone,
          createdAt: sql<Date>`coalesce(${customerProfile.createdAt}, ${user.createdAt})`,
          updatedAt: sql<Date>`coalesce(${customerProfile.updatedAt}, ${user.updatedAt})`,
        })
        .from(user)
        .leftJoin(customerProfile, eq(customerProfile.userId, user.id))
        .where(whereClause)
        .orderBy(desc(user.createdAt))
        .limit(input.limit)
        .offset(offset),
      context.db
        .select({ count: sql<number>`count(*)::int` })
        .from(user)
        .leftJoin(customerProfile, eq(customerProfile.userId, user.id))
        .where(whereClause),
    ]);

    return {
      items: rows.map((row) => ({
        userId: row.userId,
        email: row.email,
        name: row.name,
        fullName: row.fullName,
        companyName: row.companyName ?? null,
        phone: row.phone ?? null,
        createdAt: new Date(row.createdAt).toISOString(),
        updatedAt: new Date(row.updatedAt).toISOString(),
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
    const [customerRow] = await context.db
      .select({
        userId: user.id,
        email: user.email,
        name: user.name,
        fullName: sql<string>`coalesce(${customerProfile.fullName}, ${user.name})`,
        companyName: customerProfile.companyName,
        phone: customerProfile.phone,
        createdAt: sql<Date>`coalesce(${customerProfile.createdAt}, ${user.createdAt})`,
        updatedAt: sql<Date>`coalesce(${customerProfile.updatedAt}, ${user.updatedAt})`,
      })
      .from(user)
      .leftJoin(customerProfile, eq(customerProfile.userId, user.id))
      .where(eq(user.id, input.id))
      .limit(1);

    if (!customerRow) {
      throw new ORPCError('NOT_FOUND', { message: 'Customer not found' });
    }

    const [addresses, notes] = await Promise.all([
      context.db.select().from(customerAddress).where(eq(customerAddress.userId, input.id)),
      context.db
        .select({
          id: customerNote.id,
          userId: customerNote.userId,
          note: customerNote.note,
          createdBy: customerNote.createdBy,
          createdByName: user.name,
          createdAt: customerNote.createdAt,
          updatedAt: customerNote.updatedAt,
        })
        .from(customerNote)
        .leftJoin(user, eq(user.id, customerNote.createdBy))
        .where(eq(customerNote.userId, input.id))
        .orderBy(desc(customerNote.createdAt)),
    ]);

    return {
      userId: customerRow.userId,
      email: customerRow.email,
      name: customerRow.name,
      fullName: customerRow.fullName,
      companyName: customerRow.companyName ?? null,
      phone: customerRow.phone ?? null,
      createdAt: new Date(customerRow.createdAt).toISOString(),
      updatedAt: new Date(customerRow.updatedAt).toISOString(),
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
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, input.id))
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
