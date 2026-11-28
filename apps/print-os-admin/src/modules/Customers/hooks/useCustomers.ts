import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ListCustomersInput } from '@print-os/api-contract';
import { orpc } from '@/lib/orpc';

export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params: ListCustomersInput) => [...customerKeys.lists(), params] as const,
  details: () => [...customerKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
};

export function useCustomersQuery(params: ListCustomersInput) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => orpc.customers.list(params),
  });
}

export function useCustomerDetailQuery(id: string) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => orpc.customers.getById({ id }),
    enabled: Boolean(id),
  });
}

export function useAddCustomerNoteMutation(customerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (note: string) => orpc.customers.addNote({ id: customerId, note }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.detail(customerId) });
    },
  });
}
