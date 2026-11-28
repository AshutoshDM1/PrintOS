import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import type { RouterContractClient } from '@orpc/contract';
import type { AppContract } from '@print-os/api-contract';
import { supabase } from './supabase';

const origin = import.meta.env.VITE_API_URL;
if (!origin) {
  throw new Error('Missing required environment variable: VITE_API_URL');
}

const link = new RPCLink({
  origin,
  url: '/rpc',
  fetch: async (url, init) => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    const headers = new Headers(init?.headers);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return globalThis.fetch(url, {
      ...init,
      headers,
      credentials: 'include',
    });
  },
});

export const orpc: RouterContractClient<AppContract> = createORPCClient(link);
