import { openapi } from '@orpc/openapi';
import * as z from 'zod';
import { base } from '../../orpc.js';
import { getApiStatus } from './api.controller.js';

export const api = base
  .meta(openapi({ method: 'GET', path: '/' }))
  .output(
    z.object({
      message: z.string(),
      timestamp: z.string(),
      status: z.literal('healthy'),
    }),
  )
  .handler(async () => {
    return getApiStatus();
  });
