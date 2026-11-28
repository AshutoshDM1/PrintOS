import { Redis } from 'ioredis';

const rawRedisUrl = process.env.REDIS_URL;
if (!rawRedisUrl) {
  throw new Error('Missing required environment variable: REDIS_URL');
}
const redisUrl: string = rawRedisUrl;

/**
 * Creates an IORedis connection configured for BullMQ queues and workers.
 * BullMQ requires `maxRetriesPerRequest: null` on blocking worker connections.
 */
export function createRedisConnection(): Redis {
  return new Redis(redisUrl, {
    maxRetriesPerRequest: null,
  });
}
