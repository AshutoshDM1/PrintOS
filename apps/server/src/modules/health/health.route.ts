import { openapi } from '@orpc/openapi';
import * as z from 'zod';
import { base } from '../../orpc.js';
import { getHealthStatus } from './health.controller.js';

export const health = base
  .meta(openapi({ method: 'GET', path: '/health' }))
  .output(
    z.object({
      message: z.string(),
      timestamp: z.string(),
      status: z.literal('healthy'),
    }),
  )
  .handler(async () => {
    return getHealthStatus();
  });
