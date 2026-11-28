import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { orpc } from '@/lib/orpc';

import type { McpKeyItem } from '../components/McpKeyRow';

export const MCP_KEYS_QUERY_KEY = ['mcp-keys'] as const;

export function useMcpKeys() {
  return useQuery({
    queryKey: MCP_KEYS_QUERY_KEY,
    queryFn: () => orpc.mcpKeys.list(),
  });
}

export function useCreateMcpKey(
  onCreated?: (payload: { key: McpKeyItem; rawKey: string }) => void,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => orpc.mcpKeys.create({ name }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: MCP_KEYS_QUERY_KEY });
      toast.success('MCP API key created');
      onCreated?.({ key: res.key, rawKey: res.rawKey });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Failed to create API key');
    },
  });
}

export function useRevokeMcpKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orpc.mcpKeys.revoke({ id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MCP_KEYS_QUERY_KEY });
      toast.success('MCP API key revoked');
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Failed to revoke API key');
    },
  });
}

export function useDeleteMcpKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orpc.mcpKeys.remove({ id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MCP_KEYS_QUERY_KEY });
      toast.success('MCP API key deleted permanently');
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Failed to delete API key');
    },
  });
}
