import {
  createCustomerAddressInputSchema,
  customerAddressSchema,
  customerProfileMeSchema,
  deleteCustomerAddressInputSchema,
  deleteCustomerAddressOutputSchema,
  updateCustomerProfileInputSchema,
} from '@print-os/api-contract';
import { openapi } from '@orpc/openapi';
import { ORPCError } from '@orpc/server';
import { and, desc, eq, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { customerAddress, customerProfile, draftOrder, order } from '../../db/schema.js';
import { supabaseAdmin } from '../../lib/supabase.js';
import { authedBase } from '../../orpc.js';

async function buildProfileResponse(
  db: Parameters<Parameters<typeof authedBase.handler>[0]>[0]['context']['db'],
  userId: string,
  fallbackEmail: string,
  fallbackName: string,
) {
  let [profile] = await db
    .select()
    .from(customerProfile)
    .where(eq(customerProfile.userId, userId))
    .limit(1);

  if (!profile) {
    const [inserted] = await db
      .insert(customerProfile)
      .values({
        userId,
        email: fallbackEmail,
        fullName: fallbackName,
      })
      .onConflictDoNothing()
      .returning();

    profile = inserted;
    if (!profile) {
      [profile] = await db
        .select()
        .from(customerProfile)
        .where(eq(customerProfile.userId, userId))
        .limit(1);
    }
  }

  if (!profile) {
    throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to load customer profile' });
  }

  const [addresses, orderCountRows, draftCountRows, authUserRes] = await Promise.all([
    db
      .select()
      .from(customerAddress)
      .where(eq(customerAddress.userId, userId))
      .orderBy(desc(customerAddress.isDefault)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(order)
      .where(eq(order.userId, userId)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(draftOrder)
      .where(eq(draftOrder.userId, userId)),
    supabaseAdmin.auth.admin.getUserById(userId).catch(() => null),
  ]);

  const avatarUrl =
    (authUserRes?.data?.user?.user_metadata?.avatar_url as string | undefined) ?? null;

  return {
    userId: profile.userId,
    email: profile.email,
    name: profile.fullName,
    fullName: profile.fullName,
    companyName: profile.companyName ?? null,
    phone: profile.phone ?? null,
    avatarUrl,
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
    stats: {
      totalOrders: orderCountRows[0]?.count ?? 0,
      totalDrafts: draftCountRows[0]?.count ?? 0,
    },
  };
}

const getMe = authedBase
  .meta(
    openapi({
      method: 'GET',
      path: '/profile',
      tags: ['Profile'],
      summary: 'Get current customer profile',
      description: 'Get the authenticated customer profile, addresses, and order/draft counts.',
    }),
  )
  .input(z.void())
  .output(customerProfileMeSchema)
  .handler(async ({ context }) => {
    return buildProfileResponse(context.db, context.user.id, context.user.email, context.user.name);
  });

const updateMe = authedBase
  .meta(
    openapi({
      method: 'PATCH',
      path: '/profile',
      tags: ['Profile'],
      summary: 'Update current customer profile',
      description:
        'Update full name, company name, and phone number for the authenticated customer.',
    }),
  )
  .input(updateCustomerProfileInputSchema)
  .output(customerProfileMeSchema)
  .handler(async ({ context, input }) => {
    const companyName = input.companyName?.trim() || null;
    const phone = input.phone?.trim() || null;

    const [existing] = await context.db
      .select({ userId: customerProfile.userId })
      .from(customerProfile)
      .where(eq(customerProfile.userId, context.user.id))
      .limit(1);

    if (!existing) {
      await context.db.insert(customerProfile).values({
        userId: context.user.id,
        email: context.user.email,
        fullName: input.fullName,
        companyName,
        phone,
      });
    } else {
      await context.db
        .update(customerProfile)
        .set({
          fullName: input.fullName,
          companyName,
          phone,
        })
        .where(eq(customerProfile.userId, context.user.id));
    }

    // Best-effort sync to Supabase Auth user_metadata so session/header stays consistent.
    await supabaseAdmin.auth.admin
      .updateUserById(context.user.id, {
        user_metadata: { full_name: input.fullName },
      })
      .catch(() => null);

    return buildProfileResponse(context.db, context.user.id, context.user.email, input.fullName);
  });

const createAddress = authedBase
  .meta(
    openapi({
      method: 'POST',
      path: '/profile/addresses',
      tags: ['Profile'],
      summary: 'Add saved delivery address',
      description: 'Add a delivery address for the authenticated customer.',
    }),
  )
  .input(createCustomerAddressInputSchema)
  .output(customerAddressSchema)
  .handler(async ({ context, input }) => {
    const existingAddresses = await context.db
      .select({ id: customerAddress.id })
      .from(customerAddress)
      .where(eq(customerAddress.userId, context.user.id));

    const shouldBeDefault = input.isDefault || existingAddresses.length === 0;

    if (shouldBeDefault && existingAddresses.length > 0) {
      await context.db
        .update(customerAddress)
        .set({ isDefault: false })
        .where(eq(customerAddress.userId, context.user.id));
    }

    const [created] = await context.db
      .insert(customerAddress)
      .values({
        id: `addr_${randomUUID()}`,
        userId: context.user.id,
        label: input.label,
        line1: input.line1,
        line2: input.line2?.trim() || null,
        city: input.city,
        state: input.state,
        postalCode: input.postalCode,
        country: input.country,
        isDefault: shouldBeDefault,
      })
      .returning();

    if (!created) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Failed to save address' });
    }

    return {
      id: created.id,
      userId: created.userId,
      label: created.label,
      line1: created.line1,
      line2: created.line2 ?? null,
      city: created.city,
      state: created.state,
      postalCode: created.postalCode,
      country: created.country,
      isDefault: created.isDefault,
    };
  });

const deleteAddress = authedBase
  .meta(
    openapi({
      method: 'DELETE',
      path: '/profile/addresses/{addressId}',
      tags: ['Profile'],
      summary: 'Delete saved delivery address',
      description: 'Delete a saved delivery address belonging to the authenticated customer.',
    }),
  )
  .input(deleteCustomerAddressInputSchema)
  .output(deleteCustomerAddressOutputSchema)
  .handler(async ({ context, input }) => {
    const deleted = await context.db
      .delete(customerAddress)
      .where(
        and(eq(customerAddress.id, input.addressId), eq(customerAddress.userId, context.user.id)),
      )
      .returning({ id: customerAddress.id });

    if (deleted.length === 0) {
      throw new ORPCError('NOT_FOUND', { message: 'Address not found' });
    }

    return { success: true };
  });

export const profile = {
  getMe,
  updateMe,
  createAddress,
  deleteAddress,
};
