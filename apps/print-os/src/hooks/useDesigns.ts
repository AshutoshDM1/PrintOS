import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type SaveDesignPayload, designService } from '@/services';

export function useSavedDesigns(enabled = true) {
  return useQuery({
    queryKey: ['designs'],
    queryFn: () => designService.listDesigns(),
    enabled,
  });
}

export function useSaveDesign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveDesignPayload) => designService.saveDesign(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
    },
  });
}

export function useDeleteDesign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (designId: string) => designService.deleteDesign(designId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designs'] });
    },
  });
}
