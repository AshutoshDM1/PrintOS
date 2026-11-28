import { api } from './modules/api/index.js';
import { customers } from './modules/customers/index.js';
import { health } from './modules/health/index.js';
import { users } from './modules/users/users.route.js';

export const router = {
  health,
  api,
  customers,
  users,
};

export type AppRouter = typeof router;
