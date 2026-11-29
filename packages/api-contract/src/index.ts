import { oc } from '@orpc/contract';
import * as z from 'zod';
import { adminOrdersContract } from './admin-orders.contract.js';
import { catalogContract } from './catalog.contract.js';
import { customersContract } from './customers.contract.js';
import { draftContract } from './draft.contract.js';
import { orderContract } from './order.contract.js';
import { quoteContract } from './quote.contract.js';
import { usersContract } from './users.contract.js';

export const statusOutputSchema = z.object({
  message: z.string(),
  timestamp: z.string(),
  status: z.literal('healthy'),
});

export const appContract = {
  health: oc.output(statusOutputSchema),
  api: oc.output(statusOutputSchema),
  catalog: catalogContract,
  quote: quoteContract,
  draft: draftContract,
  orders: orderContract,
  adminOrders: adminOrdersContract,
  customers: customersContract,
  users: usersContract,
};

export type AppContract = typeof appContract;

export * from './admin-orders.contract.js';
export * from './catalog.contract.js';
export * from './customers.contract.js';
export * from './draft.contract.js';
export * from './order.contract.js';
export * from './quote.contract.js';
export * from './users.contract.js';
