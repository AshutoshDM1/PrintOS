import { api } from './modules/api/index.js';
import { blogs } from './modules/blogs/index.js';
import { health } from './modules/health/index.js';
import { mcpKeys } from './modules/mcp-keys/mcp-keys.route.js';
import { users } from './modules/users/users.route.js';

export const router = {
  health,
  api,
  blogs,
  mcpKeys,
  users,
};

export type AppRouter = typeof router;
