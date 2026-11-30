'use client';

import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { designService, quoteService } from '@/services';

const FabricStudio = dynamic(
  () => import('./components/FabricStudio').then((mod) => mod.FabricStudio),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-dvh w-full items-center justify-center bg-background text-muted-foreground gap-2 text-sm">
        <Loader2 className="size-4 animate-spin" />
        <span>Loading Design Studio...</span>
      </div>
    ),
  },
);

export function DesignEditorClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const designId = searchParams.get('designId') ?? undefined;
  const quoteId = searchParams.get('quoteId') ?? undefined;

  const { data: existingDesign, isLoading: designLoading } = useQuery({
    queryKey: ['design', designId],
    queryFn: () => designService.getDesign(designId as string),
    enabled: Boolean(designId),
  });

  const { data: quote, isLoading: quoteLoading } = useQuery({
    queryKey: ['quote', quoteId],
    queryFn: () => quoteService.getQuoteById(quoteId as string),
    enabled: Boolean(quoteId),
  });

  if ((designId && designLoading) || (quoteId && quoteLoading)) {
    return (
      <div className="flex h-dvh w-full items-center justify-center bg-background text-muted-foreground gap-2 text-sm">
        <Loader2 className="size-4 animate-spin" />
        <span>Loading Design Studio...</span>
      </div>
    );
  }

  const defaultOrientation =
    quote?.selectedOptions.find((o) => o.groupKey === 'orientation')?.value === 'landscape'
      ? 'landscape'
      : 'portrait';

  return (
    <div className="h-dvh w-full">
      <FabricStudio
        productId={quote?.productId ?? existingDesign?.productId ?? 'standalone'}
        productName={quote?.productName ?? 'Custom Print'}
        defaultOrientation={defaultOrientation}
        initialDesign={existingDesign ?? null}
        backHref={quoteId ? `/orders/new?quoteId=${encodeURIComponent(quoteId)}` : '/designs'}
        backLabel={quoteId ? 'Back to Order' : 'Saved Designs'}
        orderActionLabel={quoteId ? 'Use Design for Order' : 'Select Product & Order'}
        onOrderWithSavedDesign={(saved) => {
          if (typeof window !== 'undefined') {
            window.sessionStorage.setItem('printos_pending_design_id', saved.id);
          }
          if (quoteId) {
            router.push(
              `/orders/new?quoteId=${encodeURIComponent(quoteId)}&designId=${encodeURIComponent(saved.id)}`,
            );
          } else {
            router.push(`/products?designId=${encodeURIComponent(saved.id)}`);
          }
        }}
        onSaved={(saved) => {
          if (!designId) {
            const nextParams = new URLSearchParams(searchParams.toString());
            nextParams.set('designId', saved.id);
            router.replace(`/editor?${nextParams.toString()}`);
          }
        }}
      />
    </div>
  );
}
