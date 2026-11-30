import { Link } from 'react-router';
import type { AdminDraftSummaryDTO } from '@print-os/api-contract';
import { AlertTriangle, ExternalLink, FileImage } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatMoney, getDraftWorkflowMeta } from '../workflow-state';

export interface DraftDetailDialogProps {
  draft: AdminDraftSummaryDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onViewArtwork: (draftId: string) => void;
  onViewProofFile: (draftId: string, proofVersionId: string) => void;
  onPublishProof: (draft: AdminDraftSummaryDTO) => void;
  isLoadingArtwork?: boolean;
  isLoadingProof?: boolean;
}

export function DraftDetailDialog({
  draft,
  open,
  onOpenChange,
  onViewArtwork,
  onViewProofFile,
  onPublishProof,
  isLoadingArtwork = false,
  isLoadingProof = false,
}: DraftDetailDialogProps) {
  if (!draft) return null;

  const workflow = getDraftWorkflowMeta(draft.status);
  const canPublish = draft.status !== 'paid' && draft.status !== 'cancelled';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <DialogTitle>{draft.productName}</DialogTitle>
            <Badge variant="outline" className={workflow.badgeClass}>
              {workflow.label}
            </Badge>
          </div>
          <DialogDescription>
            Draft {draft.id} · {workflow.readiness}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-border bg-muted/30 p-3.5 text-xs sm:grid-cols-3">
            <div>
              <p className="text-muted-foreground">Customer</p>
              <Link
                to={`/dashboard/customers/${draft.userId}`}
                className="inline-block font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              >
                {draft.customerName ?? draft.customerEmail ?? 'View Customer'}
              </Link>
            </div>
            <div>
              <p className="text-muted-foreground">Quantity</p>
              <p className="font-medium text-foreground tabular-nums">
                {draft.quantity.toLocaleString()} pcs
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Quote Total (incl. GST)</p>
              <p className="font-medium text-foreground tabular-nums">
                {formatMoney(draft.breakdown.total, draft.breakdown.currency)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5">
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <FileImage className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{draft.artworkFileName}</p>
                <p className="text-muted-foreground">
                  {draft.artworkMimeType} · {(draft.artworkSizeBytes / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLoadingArtwork}
              onClick={() => onViewArtwork(draft.id)}
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              View Artwork
            </Button>
          </div>

          {draft.selectedOptions.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-foreground">Selected Options</p>
              <div className="flex flex-wrap gap-1.5">
                {draft.selectedOptions.map((opt) => (
                  <Badge key={`${opt.groupKey}-${opt.value}`} variant="secondary">
                    {opt.groupLabel}: {opt.label}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {draft.latestProof?.changeRequestNote && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">Customer change request</p>
                <p>{draft.latestProof.changeRequestNote}</p>
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-foreground">
                Proof Version Timeline ({draft.proofHistory.length})
              </p>
              <span className="text-[11px] text-muted-foreground">Latest shown first</span>
            </div>
            {draft.proofHistory.length === 0 ? (
              <p className="text-xs text-muted-foreground">No proof versions published yet.</p>
            ) : (
              <div className="relative space-y-2.5 pl-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-px before:bg-border">
                {draft.proofHistory.map((p) => (
                  <div
                    key={p.id}
                    className="relative rounded-xl border border-border/80 bg-card p-3 text-xs space-y-1.5"
                  >
                    <span
                      className={`absolute -left-[13px] top-4 size-2 rounded-full ring-2 ring-background ${
                        p.status === 'approved'
                          ? 'bg-emerald-500'
                          : p.status === 'changes_requested'
                            ? 'bg-amber-500'
                            : 'bg-primary'
                      }`}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="font-medium">
                          v{p.versionNumber}
                        </Badge>
                        <span className="font-medium capitalize text-foreground">
                          {p.status.replaceAll('_', ' ')}
                        </span>
                        {p.hasProofFile && (
                          <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                            {p.fileName ?? 'Proof attached'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {p.hasProofFile && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            disabled={isLoadingProof}
                            onClick={() => onViewProofFile(draft.id, p.id)}
                          >
                            <ExternalLink className="size-3" aria-hidden="true" />
                            View Proof
                          </Button>
                        )}
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(p.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    {p.previewNote && <p className="text-muted-foreground">{p.previewNote}</p>}
                    {p.changeRequestNote && (
                      <p className="rounded-md bg-amber-500/10 px-2.5 py-1.5 text-amber-800 dark:text-amber-300">
                        Revision note: {p.changeRequestNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {canPublish && (
            <Button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onPublishProof(draft);
              }}
            >
              {draft.latestProof?.status === 'pending'
                ? 'Publish Proof Ready'
                : 'Publish New Proof Version'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
