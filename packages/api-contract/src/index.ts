import { oc } from '@orpc/contract';
import * as z from 'zod';
import { adminCatalogContract } from './admin-catalog.contract.js';
import { adminOrdersContract } from './admin-orders.contract.js';
import { adminProofsContract } from './admin-proofs.contract.js';
import { adminReportsContract } from './admin-reports.contract.js';
import { catalogContract } from './catalog.contract.js';
import { customersContract } from './customers.contract.js';
import { designContract } from './design.contract.js';
import { draftContract } from './draft.contract.js';
import { notificationsContract } from './notifications.contract.js';
import { orderContract } from './order.contract.js';
import { productionFilesContract } from './production-files.contract.js';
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
  design: designContract,
  draft: draftContract,
  orders: orderContract,
  adminOrders: adminOrdersContract,
  adminCatalog: adminCatalogContract,
  adminProofs: adminProofsContract,
  adminReports: adminReportsContract,
  productionFiles: productionFilesContract,
  notifications: notificationsContract,
  customers: customersContract,
  users: usersContract,
};

export type AppContract = typeof appContract;

export * from './admin-catalog.contract.js';
export * from './admin-orders.contract.js';
export * from './admin-proofs.contract.js';
export * from './admin-reports.contract.js';
export * from './catalog.contract.js';
export * from './customers.contract.js';
export * from './design.contract.js';
export * from './draft.contract.js';
export * from './notifications.contract.js';
export * from './order.contract.js';
export * from './production-files.contract.js';
export * from './quote.contract.js';
export * from './users.contract.js';
