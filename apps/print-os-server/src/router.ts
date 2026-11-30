import { adminCatalog } from './modules/admin-catalog/index.js';
import { adminOrders } from './modules/admin-orders/index.js';
import { adminProofs } from './modules/admin-proofs/index.js';
import { adminReports } from './modules/admin-reports/index.js';
import { api } from './modules/api/index.js';
import { catalog } from './modules/catalog/index.js';
import { customers } from './modules/customers/index.js';
import { design } from './modules/design/index.js';
import { draft } from './modules/draft/index.js';
import { health } from './modules/health/index.js';
import { notifications } from './modules/notifications/index.js';
import { orders } from './modules/orders/index.js';
import { productionFiles } from './modules/production-files/index.js';
import { profile } from './modules/profile/index.js';
import { quote } from './modules/quote/index.js';
import { users } from './modules/users/users.route.js';

export const router = {
  health,
  api,
  catalog,
  quote,
  design,
  draft,
  orders,
  profile,
  adminOrders,
  adminCatalog,
  adminProofs,
  adminReports,
  productionFiles,
  notifications,
  customers,
  users,
};

export type AppRouter = typeof router;
