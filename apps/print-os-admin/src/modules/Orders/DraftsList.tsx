import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ExternalLink,
  FileImage,
  Inbox,
  RefreshCw,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useAdminDraftsQuery,
  useArtworkSignedUrlMutation,
  usePublishProofMutation,
} from './hooks/useAdminOrders';
import { Section } from '../../shared/Section/Section';

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function getStatusBadgeClasses(status: string) {
  switch (status) {
    case 'proof_ready':
    case 'approved':
    case 'paid':
    case 'completed':
      return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'changes_requested':
    case 'payment_failed':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300';
    case 'cancelled':
      return 'border-destructive/30 bg-destructive/10 text-destructive';
    default:
      return 'border-primary/25 bg-primary/10 text-primary';
  }
}

export function DraftsList() {
  const { data, isLoading, isError, error, refetch } = useAdminDraftsQuery();
  const publishMutation = usePublishProofMutation();
  const signedUrlMutation = useArtworkSignedUrlMutation();
  const [notes, setNotes] = useState<Record<string, string>>({});

  const handleViewArtwork = async (draftId: string) => {
    try {
      const res = await signedUrlMutation.mutateAsync(draftId);
      window.open(res.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to open artwork.');
    }
  };

  const handlePublishProof = async (draftId: string) => {
    try {
      await publishMutation.mutateAsync({
        draftId,
        previewNote: notes[draftId] || undefined,
      });
      toast.success('Proof published as ready for customer approval.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to publish proof.');
    }
  };

  return (
    <Section className="max-w-3xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-medium tracking-tight text-foreground">
              Drafts &amp; Prepress Proofs
            </h1>
            {data && (
              <span className="inline-flex items-center rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                {data.items.length} {data.items.length === 1 ? 'draft' : 'drafts'}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Inspect private customer artwork and publish prepress proofs so customers can approve
            and check out.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-label="Loading customer drafts">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={`draft-skeleton-${idx}`}
              className="rounded-2xl border border-border bg-card p-5 space-y-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-44" />
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-64" />
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-8 w-28 rounded-2xl" />
                </div>
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
              <div className="flex gap-2">
                <Skeleton className="h-9 flex-1 rounded-xl" />
                <Skeleton className="h-9 w-40 rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{error instanceof Error ? error.message : 'Failed to load drafts.'}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            Refresh
          </Button>
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
          <div className="flex size-11 items-center justify-center rounded-2xl border border-border bg-muted/60 text-muted-foreground">
            <Inbox className="size-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-foreground">No customer draft orders yet.</p>
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      ) : (
        <div className="gap-4 space-y-4">
          {data.items.map((draft) => {
            const latest = draft.latestProof;
            const canPublish = draft.status !== 'paid' && draft.status !== 'cancelled';

            return (
              <article
                key={draft.id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-border/80"
              >
                <div className="flex-1 space-y-4 p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-medium text-foreground">
                          {draft.productName}
                        </h2>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadgeClasses(
                            draft.status,
                          )}`}
                        >
                          {draft.status.replaceAll('_', ' ')}
                        </span>
                        {latest && (
                          <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                            Proof v{latest.versionNumber}: {latest.status.replaceAll('_', ' ')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">Draft {draft.id}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-base font-medium text-foreground tabular-nums">
                          {formatMoney(draft.breakdown.total, draft.breakdown.currency)}
                        </p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {draft.quantity.toLocaleString()} pcs
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={signedUrlMutation.isPending}
                        onClick={() => handleViewArtwork(draft.id)}
                      >
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        View Artwork
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 rounded-xl border border-border/70 bg-muted/35 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-2 text-xs text-foreground">
                      <FileImage className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                      <span className="truncate font-medium">{draft.artworkFileName}</span>
                    </div>

                    {draft.selectedOptions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {draft.selectedOptions.map((o) => (
                          <span
                            key={`${o.groupLabel}-${o.label}`}
                            className="inline-flex items-center rounded-lg border border-border/80 bg-background px-2 py-0.5 text-xs text-muted-foreground"
                          >
                            <span className="text-foreground/80">{o.groupLabel}:</span>&nbsp;
                            {o.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {latest?.changeRequestNote && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                      <p>Customer change request: {latest.changeRequestNote}</p>
                    </div>
                  )}
                </div>

                {canPublish && (
                  <div className="flex flex-col gap-2.5 border-t border-border/70 bg-muted/25 px-5 py-3.5 sm:flex-row sm:items-center">
                    <Input
                      placeholder="Optional prepress note for customer..."
                      aria-label={`Prepress note for ${draft.productName}`}
                      value={notes[draft.id] ?? ''}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [draft.id]: e.target.value }))
                      }
                      className="bg-background sm:flex-1"
                    />
                    <Button
                      type="button"
                      size="sm"
                      disabled={publishMutation.isPending}
                      onClick={() => handlePublishProof(draft.id)}
                    >
                      <Send className="size-3.5" aria-hidden="true" />
                      {latest?.status === 'pending'
                        ? 'Publish Proof Ready'
                        : 'Publish New Proof Version'}
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </Section>
  );
}

export default DraftsList;
