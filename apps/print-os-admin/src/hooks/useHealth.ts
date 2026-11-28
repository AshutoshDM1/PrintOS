import { useQuery } from '@tanstack/react-query';
import { healthService } from '@/services';

export const healthKeys = {
  all: ['health'] as const,
};

export function useHealthQuery() {
  return useQuery({
    queryKey: healthKeys.all,
    queryFn: () => healthService.getHealth(),
  });
}
