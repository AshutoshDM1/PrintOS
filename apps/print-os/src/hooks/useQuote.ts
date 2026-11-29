'use client';

import { useMutation } from '@tanstack/react-query';
import { type CreateQuotePayload, quoteService } from '@/services';

export function useCreateQuote() {
  return useMutation({
    mutationFn: (payload: CreateQuotePayload) => quoteService.createQuote(payload),
  });
}
