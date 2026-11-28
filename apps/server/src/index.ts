import { OpenAPIGenerator } from '@orpc/openapi';
import { OpenAPIHandler } from '@orpc/openapi/node';
import { OpenAPIReferenceHandlerPlugin } from '@orpc/openapi/plugins';
import { onError } from '@orpc/server';
import { RPCHandler } from '@orpc/server/node';
import { toNodeHandler } from 'better-auth/node';
import cors from 'cors';
import express from 'express';
import { db, pool } from './db/index.js';
import { auth, trustedOrigins } from './lib/auth.js';
import {
  startBlogPublishWorker,
  stopBlogScheduler,
  syncScheduledBlogJobs,
} from './modules/blogs/blog-scheduler.queue.js';
import { handleBlogMcpRequest } from './modules/mcp-blogs/mcp-blogs.server.js';
import { router } from './router.js';

const app = express();
const port = process.env.PORT || 5000;

app.use((_req, res, next) => {
  res.setHeader('Referrer-Policy', 'origin-when-cross-origin');
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || trustedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    exposedHeaders: ['Content-Disposition', 'Standard-Server'],
    credentials: true,
    optionsSuccessStatus: 204,
  }),
);

// Mount Better Auth and oRPC handlers before express.json() to avoid body-parser conflicts
app.all('/api/auth/*splat', toNodeHandler(auth));

const handlerOptions = {
  interceptors: [
    onError((error: unknown) => {
      console.error(error);
    }),
  ],
};

const openApiGenerator = new OpenAPIGenerator();

const rpcHandler = new RPCHandler(router, handlerOptions);
const openApiHandler = new OpenAPIHandler(router, {
  ...handlerOptions,
  plugins: [
    new OpenAPIReferenceHandlerPlugin({
      provider: 'swagger',
      docsPath: '/docs',
      specPath: '/spec.json',
      spec: () =>
        openApiGenerator.generate(router, {
          version: '3.1.0',
          base: {
            info: {
              title: 'OpnixLabs CRM API',
              version: '1.0.0',
              description: 'Backend APIs for OpnixLabs CRM blogs, health, and workspace services.',
            },
            servers: [{ url: '/api' }],
          },
        }),
    }),
  ],
});

// Mount oRPC handlers before express.json() to avoid body-parser conflicts
for (const { prefix, handler } of [
  { prefix: '/rpc', handler: rpcHandler },
  { prefix: '/api', handler: openApiHandler },
] as const) {
  app.use(`${prefix}{/*path}`, async (req, res, next) => {
    const { matched } = await handler.handle(req, res, {
      prefix,
      context: { headers: req.headers, db },
    });

    if (matched) {
      return;
    }

    next();
  });
}

app.use(express.json());

app.all('/mcp/blogs', handleBlogMcpRequest);

app.get('/', (_req, res) => {
  res.json({
    message: 'Welcome to the Opnix Labs Server!',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

startBlogPublishWorker(db);
void syncScheduledBlogJobs(db).catch((err) => {
  console.error('[blog-publish] Failed to sync scheduled blog jobs on startup:', err);
});

const server = app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

const shutdown = async () => {
  server.close();
  await stopBlogScheduler();
  await pool.end();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

export type { AppRouter } from './router.js';
