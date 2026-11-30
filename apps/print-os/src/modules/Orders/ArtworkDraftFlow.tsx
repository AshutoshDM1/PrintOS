'use client';

import { type ChangeEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  Lock,
  UploadCloud,
} from 'lucide-react';
import { useCreateDraft, useUploadArtwork } from '@/hooks/useDraft';
import {
  type ArtworkUploadPayload,
  DraftRequestError,
  type QuoteSnapshot,
  type SavedDesign,
  designService,
  isFabricDesignJson,
  quoteService,
} from '@/services';
import { Breadcrumb, Heading, PageHeader, Section } from '@/shared';

const ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
  'application/postscript',
  'application/illustrator',
]);
const MAX_BYTES = 10 * 1024 * 1024;

function resolveArtworkMimeType(file: File): ArtworkUploadPayload['mimeType'] | null {
  if (ALLOWED_TYPES.has(file.type)) {
    return file.type as ArtworkUploadPayload['mimeType'];
  }
  if (file.name.toLowerCase().endsWith('.ai')) {
    return 'application/illustrator';
  }
  return null;
}

interface ArtworkDraftFlowProps {
  quoteId?: string;
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function ArtworkDraftFlow({ quoteId }: ArtworkDraftFlowProps) {
  const router = useRouter();
  const uploadMutation = useUploadArtwork();
  const createDraftMutation = useCreateDraft();

  const [quote, setQuote] = useState<QuoteSnapshot | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(Boolean(quoteId));
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [refreshingQuote, setRefreshingQuote] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [activeSavedDesign, setActiveSavedDesign] = useState<SavedDesign | null>(null);

  useEffect(() => {
    if (!quoteId || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const pendingId =
      params.get('designId') || window.sessionStorage.getItem('printos_pending_design_id');
    if (!pendingId) return;

    let cancelled = false;
    designService
      .getDesign(pendingId)
      .then(async (dsn) => {
        if (cancelled) return;
        setActiveSavedDesign(dsn);
        if (isFabricDesignJson(dsn.designJson) && dsn.designJson.thumbnailDataUrl) {
          const res = await fetch(dsn.designJson.thumbnailDataUrl);
          const blob = await res.blob();
          const slug = (dsn.name || 'saved-design').replace(/\s+/g, '-').toLowerCase();
          const file = new File([blob], `${slug}.png`, { type: 'image/png' });
          if (!cancelled) {
            setSelectedFile(file);
            setPreviewUrl(dsn.designJson.thumbnailDataUrl);
          }
        }
      })
      .catch(() => {
        // Ignore missing/expired saved design id
      });

    return () => {
      cancelled = true;
    };
  }, [quoteId]);

  useEffect(() => {
    if (!quoteId) {
      setQuoteLoading(false);
      return;
    }

    let cancelled = false;
    setQuoteLoading(true);
    setQuoteError(null);

    quoteService
      .getQuoteById(quoteId)
      .then((res) => {
        if (!cancelled) setQuote(res);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setQuoteError(err instanceof Error ? err.message : 'Unable to load quote.');
        }
      })
      .finally(() => {
        if (!cancelled) setQuoteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [quoteId]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const resolvedMime = resolveArtworkMimeType(file);
    if (!resolvedMime) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError('Unsupported format. Please upload PNG, JPG, WebP, SVG, PDF, or AI.');
      return;
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError('File must be between 1 byte and 10 MB.');
      return;
    }

    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleRefreshQuote = async () => {
    if (!quote) return;
    setRefreshingQuote(true);
    try {
      const selectedOptions = Object.fromEntries(
        quote.selectedOptions.map((opt) => [opt.groupKey, opt.value]),
      );
      const fresh = await quoteService.createQuote({
        categorySlug: quote.categorySlug,
        productSlug: quote.productSlug,
        quantity: quote.quantity,
        selectedOptions,
      });
      setQuote(fresh);
      setQuoteError(null);
      createDraftMutation.reset();
      router.replace(`/orders/new?quoteId=${encodeURIComponent(fresh.quoteId)}`);
    } catch (err: unknown) {
      setQuoteError(err instanceof Error ? err.message : 'Unable to refresh quote.');
    } finally {
      setRefreshingQuote(false);
    }
  };

  const handleSubmit = async () => {
    if (!quote || !selectedFile) return;

    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read artwork file.'));
      reader.readAsDataURL(selectedFile);
    });

    const resolvedMime = resolveArtworkMimeType(selectedFile);
    if (!resolvedMime) return;

    const uploadResult = await uploadMutation.mutateAsync({
      fileName: selectedFile.name,
      mimeType: resolvedMime,
      sizeBytes: selectedFile.size,
      contentBase64: base64,
    });

    const draft = await createDraftMutation.mutateAsync({
      quoteId: quote.quoteId,
      artworkId: uploadResult.artworkId,
    });

    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem('printos_pending_design_id');
    }
    router.push(`/orders/drafts/${encodeURIComponent(draft.id)}`);
  };

  if (!quoteId) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Start from a product quote
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            Configure your sticker options first so we can lock in your quote before uploading
            artwork.
          </p>
          <div className="mt-6">
            <Link
              href="/products/labels-stickers/custom-die-cut-stickers"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              <span>Configure Custom Stickers</span>
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  if (quoteLoading) {
    return (
      <Section height="page">
        <div className="h-72 rounded-3xl bg-muted animate-pulse" />
      </Section>
    );
  }

  if (quoteError || !quote) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Quote unavailable
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            {quoteError ?? 'This quote may have expired or does not exist.'}
          </p>
          <div className="mt-6">
            <Link
              href="/products/labels-stickers/custom-die-cut-stickers"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Return to Configurator</span>
            </Link>
          </div>
        </div>
      </Section>
    );
  }

  const mutationError = uploadMutation.error ?? createDraftMutation.error;
  const isAuthError = mutationError instanceof DraftRequestError && mutationError.status === 401;
  const isBusy = uploadMutation.isPending || createDraftMutation.isPending;

  return (
    <Section height="page">
      <div className="space-y-8">
        <div>
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Products', href: '/products' },
              {
                label: quote.productName,
                href: `/products/${quote.categorySlug}/${quote.productSlug}`,
              },
              { label: 'Upload Artwork' },
            ]}
          />
          <PageHeader
            title="Upload your artwork"
            description="Your artwork is stored privately and attached to your locked configuration for prepress proofing."
            badge={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                <Lock className="size-3.5" />
                <span>Private Storage</span>
              </span>
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Artwork Upload / Browser Designer + Preview */}
          <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="inline-flex rounded-full border border-border bg-background p-1 gap-1">
              <span className="rounded-full px-4 py-1.5 text-xs font-medium bg-neutral-950 text-white">
                Upload File
              </span>
              <Link
                href={`/editor?quoteId=${encodeURIComponent(quote.quoteId)}${
                  activeSavedDesign ? `&designId=${encodeURIComponent(activeSavedDesign.id)}` : ''
                }`}
                className="rounded-full px-4 py-1.5 text-xs font-medium text-foreground hover:bg-accent transition-colors"
              >
                Design in Browser
              </Link>
            </div>

            <label
              htmlFor="artwork-file"
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background/60 p-8 text-center cursor-pointer hover:border-foreground/40 transition-colors"
            >
              <UploadCloud className="size-8 text-foreground mb-3" />
              <span className="text-sm font-medium text-foreground">
                Click to select artwork file
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                PNG, JPG, WebP, SVG, PDF, or AI (Adobe Illustrator) · Max 10 MB
              </span>
              <input
                id="artwork-file"
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,image/png,image/jpeg,image/webp,image/svg+xml,application/pdf,application/postscript,application/illustrator"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {fileError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>{fileError}</span>
              </div>
            )}

            {selectedFile && (
              <div className="rounded-2xl border border-border bg-secondary/40 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="size-4 shrink-0 text-foreground" />
                    <span className="text-xs sm:text-sm font-medium text-foreground truncate">
                      {selectedFile.name}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </span>
                </div>

                {previewUrl && (
                  <div className="overflow-hidden rounded-xl border border-border bg-background p-3 flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Uploaded artwork preview"
                      className="max-h-56 w-auto object-contain"
                    />
                  </div>
                )}

                <div className="flex items-center gap-1.5 text-xs text-emerald-700">
                  <CheckCircle2 className="size-3.5" />
                  <span>Validated locally — ready for private upload</span>
                </div>
              </div>
            )}

            {mutationError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive space-y-2">
                <p>
                  {mutationError instanceof Error
                    ? mutationError.message
                    : 'Failed to create draft order.'}
                </p>
                {isAuthError && (
                  <Link href="/sign-in" className="inline-block font-medium underline">
                    Sign in to upload artwork and save your draft
                  </Link>
                )}
                {!isAuthError && quote && (
                  <button
                    type="button"
                    disabled={refreshingQuote}
                    onClick={handleRefreshQuote}
                    className="inline-flex items-center gap-1.5 font-medium underline cursor-pointer disabled:opacity-50"
                  >
                    {refreshingQuote ? 'Refreshing quote...' : 'Refresh quote & retry'}
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={!selectedFile || isBusy}
              onClick={handleSubmit}
              className="w-full h-11 rounded-full bg-neutral-950 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:pointer-events-none inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {isBusy ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Uploading &amp; Creating Draft...</span>
                </>
              ) : (
                <>
                  <Lock className="size-4" />
                  <span>Upload Privately &amp; Create Draft Order</span>
                </>
              )}
            </button>
          </div>

          {/* Right: Locked Quote Summary */}
          <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 space-y-4 shadow-sm">
            <h2 className="font-heading text-lg font-medium text-foreground">
              Locked Configuration
            </h2>
            <p className="text-xs text-muted-foreground">
              {quote.productName} · {quote.quantity.toLocaleString()} pcs
            </p>
            <ul className="space-y-2 text-xs sm:text-sm">
              {quote.selectedOptions.map((opt) => (
                <li key={opt.groupKey} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{opt.groupLabel}</span>
                  <span className="font-medium text-foreground">{opt.label}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border pt-3 flex items-baseline justify-between">
              <span className="text-sm font-medium text-foreground">
                Quoted Total ({quote.breakdown.currency})
              </span>
              <span className="font-heading text-xl font-medium text-foreground">
                {formatMoney(quote.breakdown.total, quote.breakdown.currency)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

export default ArtworkDraftFlow;
