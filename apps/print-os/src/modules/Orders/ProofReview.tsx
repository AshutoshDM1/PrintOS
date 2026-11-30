'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Info,
  Lock,
  MessageSquareWarning,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  useApproveProof,
  useDraftArtworkUrl,
  useDraftDetail,
  useDraftProofUrl,
  useRequestProofChanges,
} from '@/hooks/useDraft';
import { DraftRequestError } from '@/services';
import { Breadcrumb, Heading, PageHeader, Section } from '@/shared';
import { FilePreviewDialog, type StorefrontPreviewFile } from './dialogs/FilePreviewDialog';

interface ProofReviewProps {
  draftId: string;
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function ProofReview({ draftId }: ProofReviewProps) {
  const { data: draft, isLoading, isError, error, refetch } = useDraftDetail(draftId);
  const approveMutation = useApproveProof(draftId);
  const changesMutation = useRequestProofChanges(draftId);
  const artworkUrlMutation = useDraftArtworkUrl();
  const proofUrlMutation = useDraftProofUrl();
  const [changeNote, setChangeNote] = useState('');
  const [previewFile, setPreviewFile] = useState<StorefrontPreviewFile | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const handlePreviewArtwork = async () => {
    setPreviewError(null);
    try {
      const res = await artworkUrlMutation.mutateAsync(draftId);
      setPreviewFile({ ...res, title: 'Your Uploaded Artwork' });
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : 'Unable to preview artwork.');
    }
  };

  const handlePreviewProof = async (proofVersionId: string, versionNumber: number) => {
    setPreviewError(null);
    try {
      const res = await proofUrlMutation.mutateAsync({ draftId, proofVersionId });
      setPreviewFile({ ...res, title: `Prepress Proof v${versionNumber}` });
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : 'Unable to preview proof.');
    }
  };

  if (isLoading) {
    return (
      <Section height="page">
        <div className="h-80 rounded-3xl bg-muted animate-pulse" />
      </Section>
    );
  }

  const isAuthError = error instanceof DraftRequestError && error.status === 401;

  if (isError || !draft) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            {isAuthError ? 'Sign in required' : 'Draft order not found'}
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : 'Unable to load this draft order or you do not have access to it.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {isAuthError ? (
              <Link
                href="/sign-in"
                className="inline-flex h-10 items-center rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
              >
                Sign In
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <RefreshCw className="size-4" />
                <span>Retry</span>
              </button>
            )}
          </div>
        </div>
      </Section>
    );
  }

  const latest = draft.latestProof;
  const canActOnProof = latest?.status === 'ready';
  const canApproveProof = canActOnProof && Boolean(latest?.hasProofFile);

  return (
    <Section height="page">
      <div className="space-y-8">
        <div>
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Products', href: '/products' },
              {
                label: draft.productName,
                href: `/products/${draft.categorySlug}/${draft.productSlug}`,
              },
              { label: 'Proof Review' },
            ]}
          />
          <PageHeader
            title="Proof Review & Approval"
            badge={
              <span className="inline-block rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                Draft {draft.id}
              </span>
            }
          />
        </div>

        <TooltipProvider delay={150}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Current Proof Version & Actions */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex-1 flex flex-col justify-between rounded-3xl border border-border bg-card p-6 sm:p-8 gap-6 shadow-sm">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <h2 className="font-heading text-xl font-medium text-foreground">
                        {latest
                          ? `Proof Version v${latest.versionNumber}`
                          : 'No proof generated yet'}
                      </h2>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Proof review info"
                              className="text-muted-foreground"
                            >
                              <Info className="size-3.5" />
                            </Button>
                          }
                        />
                        <TooltipContent side="right" className="max-w-xs">
                          Checkout remains locked until the latest prepress proof version is
                          approved.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    {latest && (
                      <div className="flex items-center gap-2">
                        {latest.hasProofFile && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={proofUrlMutation.isPending}
                            onClick={() => void handlePreviewProof(latest.id, latest.versionNumber)}
                          >
                            <Eye className="size-3.5" />
                            <span>Preview Proof</span>
                          </Button>
                        )}
                        <span className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground capitalize">
                          {latest.status.replaceAll('_', ' ')}
                        </span>
                      </div>
                    )}
                  </div>

                  {previewError && (
                    <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2">
                      <AlertCircle className="size-4 shrink-0" />
                      <span>{previewError}</span>
                    </div>
                  )}

                  {latest?.status === 'pending' && (
                    <div className="rounded-2xl border border-border bg-[#C9DDFF]/35 px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Clock className="size-4 text-foreground shrink-0" />
                        <p className="text-sm font-medium text-foreground">
                          Pending Prepress Proof
                        </p>
                      </div>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Prepress proof details"
                              className="text-muted-foreground shrink-0"
                            >
                              <Info className="size-3.5" />
                            </Button>
                          }
                        />
                        <TooltipContent side="left" className="max-w-xs">
                          {latest.previewNote ??
                            'Our prepress team is preparing your digital proof. Automated proof generation is not yet enabled.'}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  )}

                  {latest?.status === 'ready' && !latest.hasProofFile && (
                    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <AlertCircle className="size-4 text-amber-800 shrink-0" />
                        <p className="text-sm font-medium text-amber-950">
                          Awaiting Proof File Attachment
                        </p>
                      </div>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Attachment details"
                              className="text-amber-900 shrink-0"
                            >
                              <Info className="size-3.5" />
                            </Button>
                          }
                        />
                        <TooltipContent side="left" className="max-w-xs">
                          {latest.previewNote ??
                            'Prepress posted a status update, but no proof file is attached yet.'}{' '}
                          Approval will be enabled once a proof file is uploaded.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  )}

                  {latest?.status === 'ready' && latest.hasProofFile && latest.previewNote && (
                    <div className="rounded-2xl border border-border bg-secondary/40 px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <FileText className="size-4 text-foreground shrink-0" />
                        <p className="text-xs font-medium text-foreground">
                          Prepress Note Available
                        </p>
                      </div>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Prepress status note"
                              className="text-muted-foreground shrink-0"
                            >
                              <Info className="size-3.5" />
                            </Button>
                          }
                        />
                        <TooltipContent side="left" className="max-w-xs">
                          {latest.previewNote}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  )}

                  {latest?.status === 'approved' && (
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="size-4 text-emerald-700 shrink-0" />
                        <p className="text-sm font-medium text-emerald-900">
                          Proof v{latest.versionNumber} Approved
                        </p>
                      </div>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Approval timestamp"
                              className="text-emerald-800 shrink-0"
                            >
                              <Info className="size-3.5" />
                            </Button>
                          }
                        />
                        <TooltipContent side="left" className="max-w-xs">
                          Approved on{' '}
                          {latest.actedAt ? new Date(latest.actedAt).toLocaleString() : 'just now'}.
                          Ready for checkout.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  )}

                  {latest?.status === 'changes_requested' && (
                    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <MessageSquareWarning className="size-4 text-amber-800 shrink-0" />
                        <p className="text-sm font-medium text-amber-950">
                          Changes Requested on v{latest.versionNumber}
                        </p>
                      </div>
                      {latest.changeRequestNote && (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Change request note"
                                className="text-amber-900 shrink-0"
                              >
                                <Info className="size-3.5" />
                              </Button>
                            }
                          />
                          <TooltipContent side="left" className="max-w-xs">
                            {latest.changeRequestNote}
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  )}

                  {(approveMutation.error || changesMutation.error) && (
                    <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2">
                      <AlertCircle className="size-4 shrink-0" />
                      <span>
                        {(approveMutation.error ?? changesMutation.error) instanceof Error
                          ? (approveMutation.error ?? changesMutation.error)?.message
                          : 'Action failed.'}
                      </span>
                    </div>
                  )}

                  {canActOnProof && latest && (
                    <div className="space-y-4 pt-2">
                      <Button
                        disabled={!canApproveProof || approveMutation.isPending}
                        onClick={() => {
                          if (canApproveProof) {
                            approveMutation.mutate(latest.id);
                          }
                        }}
                        className="w-full h-11"
                      >
                        {approveMutation.isPending
                          ? 'Approving...'
                          : canApproveProof
                            ? `Approve Proof v${latest.versionNumber}`
                            : 'Proof File Required Before Approval'}
                      </Button>

                      <div className="space-y-2 pt-3 border-t border-border">
                        <label
                          htmlFor="change-note"
                          className="block text-xs font-medium text-foreground"
                        >
                          Request changes
                        </label>
                        <textarea
                          id="change-note"
                          rows={3}
                          value={changeNote}
                          onChange={(e) => setChangeNote(e.target.value)}
                          placeholder="Describe cut-line, bleed, or color adjustments..."
                          className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <Button
                          variant="outline"
                          disabled={changeNote.trim().length < 5 || changesMutation.isPending}
                          onClick={() =>
                            changesMutation.mutate({ proofVersionId: latest.id, note: changeNote })
                          }
                        >
                          {changesMutation.isPending ? 'Submitting...' : 'Request Changes'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Checkout Gate */}
                <div className="border-t border-border pt-4 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Lock className="size-3.5" />
                    <span>{draft.checkoutAllowed ? 'Ready for checkout' : 'Checkout locked'}</span>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Checkout gate info"
                            className="text-muted-foreground"
                          >
                            <Info className="size-3" />
                          </Button>
                        }
                      />
                      <TooltipContent side="top" className="max-w-xs">
                        {draft.checkoutAllowed
                          ? 'Proof approved — you can now proceed to checkout.'
                          : 'Checkout remains blocked until the latest proof version is approved.'}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  {draft.checkoutAllowed ? (
                    <Button
                      nativeButton={false}
                      render={
                        <Link href={`/orders/checkout?draftId=${encodeURIComponent(draft.id)}`} />
                      }
                    >
                      Proceed to Checkout
                    </Button>
                  ) : (
                    <Button disabled>Proceed to Checkout</Button>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Immutable Order & Artwork Snapshot */}
            <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 sm:p-8 flex flex-col justify-between gap-5 shadow-sm">
              <div className="space-y-4">
                <div>
                  <h2 className="font-heading text-lg font-medium text-foreground">
                    Immutable Order Snapshot
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {draft.productName} · {draft.quantity.toLocaleString()} pcs
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-background p-3 flex items-center justify-between gap-2.5 text-xs">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText className="size-4 shrink-0 text-foreground" />
                    <span className="truncate font-medium text-foreground">
                      {draft.artworkFileName}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={artworkUrlMutation.isPending}
                    onClick={() => void handlePreviewArtwork()}
                  >
                    <Eye className="size-3" />
                    <span>Preview</span>
                  </Button>
                </div>

                {draft.proofHistory.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-border">
                    <p className="text-xs font-medium text-foreground">
                      Proof Versions ({draft.proofHistory.length})
                    </p>
                    <div className="space-y-1.5">
                      {draft.proofHistory.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-background px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-medium text-foreground capitalize">
                              v{p.versionNumber} · {p.status.replaceAll('_', ' ')}
                            </span>
                            {p.previewNote && (
                              <Tooltip>
                                <TooltipTrigger
                                  render={
                                    <Button
                                      variant="ghost"
                                      size="icon-xs"
                                      aria-label={`Version ${p.versionNumber} note`}
                                      className="text-muted-foreground"
                                    >
                                      <Info className="size-3" />
                                    </Button>
                                  }
                                />
                                <TooltipContent side="left" className="max-w-xs">
                                  {p.previewNote}
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                          {p.hasProofFile && (
                            <Button
                              variant="outline"
                              size="xs"
                              disabled={proofUrlMutation.isPending}
                              onClick={() => void handlePreviewProof(p.id, p.versionNumber)}
                            >
                              <Eye className="size-3" />
                              <span>View</span>
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <ul className="space-y-2 text-xs sm:text-sm pt-2 border-t border-border">
                  {draft.selectedOptions.map((opt) => (
                    <li key={opt.groupKey} className="flex justify-between gap-2">
                      <span className="text-muted-foreground">{opt.groupLabel}</span>
                      <span className="font-medium text-foreground">{opt.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border pt-4 flex items-baseline justify-between">
                <span className="text-sm font-medium text-foreground">
                  Locked Total ({draft.breakdown.currency})
                </span>
                <span className="font-heading text-xl font-medium text-foreground">
                  {formatMoney(draft.breakdown.total, draft.breakdown.currency)}
                </span>
              </div>
            </div>
          </div>
        </TooltipProvider>
      </div>

      <FilePreviewDialog
        file={previewFile}
        open={Boolean(previewFile)}
        onOpenChange={(open) => {
          if (!open) setPreviewFile(null);
        }}
      />
    </Section>
  );
}

export default ProofReview;
