'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ArtworkUploadPayload, type CreateDraftPayload, draftService } from '@/services';

export const draftKeys = {
  all: ['drafts'] as const,
  list: () => [...draftKeys.all, 'list'] as const,
  detail: (draftId: string) => [...draftKeys.all, draftId] as const,
};

export function useDraftsList() {
  return useQuery({
    queryKey: draftKeys.list(),
    queryFn: () => draftService.listDrafts(),
    retry: false,
  });
}

export function useUploadArtwork() {
  return useMutation({
    mutationFn: (payload: ArtworkUploadPayload) => draftService.uploadArtwork(payload),
  });
}

export function useCreateDraft() {
  return useMutation({
    mutationFn: (payload: CreateDraftPayload) => draftService.createDraft(payload),
  });
}

export function useDraftDetail(draftId: string) {
  return useQuery({
    queryKey: draftKeys.detail(draftId),
    queryFn: () => draftService.getDraft(draftId),
    enabled: Boolean(draftId),
    retry: false,
  });
}

export function useApproveProof(draftId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (proofVersionId: string) => draftService.approveProof(draftId, proofVersionId),
    onSuccess: (updated) => {
      queryClient.setQueryData(draftKeys.detail(draftId), updated);
    },
  });
}

export function useRequestProofChanges(draftId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ proofVersionId, note }: { proofVersionId: string; note: string }) =>
      draftService.requestProofChanges(draftId, proofVersionId, note),
    onSuccess: (updated) => {
      queryClient.setQueryData(draftKeys.detail(draftId), updated);
    },
  });
}

export function useDraftArtworkUrl() {
  return useMutation({
    mutationFn: (draftId: string) => draftService.getArtworkSignedUrl(draftId),
  });
}

export function useDraftProofUrl() {
  return useMutation({
    mutationFn: ({ draftId, proofVersionId }: { draftId: string; proofVersionId: string }) =>
      draftService.getProofSignedUrl(draftId, proofVersionId),
  });
}
