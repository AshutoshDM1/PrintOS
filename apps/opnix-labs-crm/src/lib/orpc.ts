import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import type { RouterContractClient } from '@orpc/contract';
import type { AppContract } from '@opnixlabs/api-contract';

const origin = import.meta.env.VITE_API_URL;
if (!origin) {
  throw new Error('Missing required environment variable: VITE_API_URL');
}

const link = new RPCLink({
  origin,
  url: '/rpc',
  fetch: (url, init) =>
    globalThis.fetch(url, {
      ...init,
      credentials: 'include',
    }),
});

export const orpc: RouterContractClient<AppContract> = createORPCClient(link);
