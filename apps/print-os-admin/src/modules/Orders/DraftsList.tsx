import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import type { AdminDraftSummaryDTO } from '@print-os/api-contract';
import {
  AlertCircle,
  AlertTriangle,
  ExternalLink,
  Eye,
  Inbox,
  MoreHorizontal,
  RefreshCw,
  Send,
  User,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  DataTable,
  type DataTableColumn,
  FilePreviewDialog,
  Heading,
  type PreviewFileData,
  Section,
} from '@/shared';
import { DraftDetailDialog } from './dialogs/DraftDetailDialog';
import { PublishProofDialog } from './dialogs/PublishProofDialog';
import {
  useAdminDraftsQuery,
  useArtworkSignedUrlMutation,
  useProofSignedUrlMutation,
  usePublishProofMutation,
  useUploadProofMutation,
} from './hooks/useAdminOrders';
import { formatMoney, getDraftWorkflowMeta } from './workflow-state';

export function DraftsList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const customerId = searchParams.get('customerId') || undefined;

  const { data, isLoading, isError, error, refetch } = useAdminDraftsQuery(
    customerId ? { customerId } : {},
  );
  const publishMutation = usePublishProofMutation();
  const uploadProofMutation = useUploadProofMutation();
  const signedUrlMutation = useArtworkSignedUrlMutation();
  const proofSignedUrlMutation = useProofSignedUrlMutation();

  const [detailDraft, setDetailDraft] = useState<AdminDraftSummaryDTO | null>(null);
  const [publishDraft, setPublishDraft] = useState<AdminDraftSummaryDTO | null>(null);
  const [previewFile, setPreviewFile] = useState<PreviewFileData | null>(null);

  const handleViewArtwork = async (draftId: string) => {
    try {
      const res = await signedUrlMutation.mutateAsync(draftId);
      setPreviewFile({ ...res, title: 'Customer Artwork Preview' });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to open artwork.');
    }
  };

  const handleViewProofFile = async (draftId: string, proofVersionId: string) => {
    try {
      const res = await proofSignedUrlMutation.mutateAsync({ draftId, proofVersionId });
      setPreviewFile({ ...res, title: 'Prepress Proof Preview' });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to open proof file.');
    }
  };

  const handlePublishStatusOnly = async (draftId: string, previewNote?: string) => {
    try {
      await publishMutation.mutateAsync({ draftId, previewNote });
      toast.success('Proof status note published.');
      setPublishDraft(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to publish proof.');
    }
  };

  const handleUploadAndPublishProof = async (
    payload: Parameters<typeof uploadProofMutation.mutateAsync>[0],
  ) => {
    try {
      await uploadProofMutation.mutateAsync(payload);
      toast.success('Proof file uploaded and published for customer approval.');
      setPublishDraft(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload proof file.');
    }
  };

  const columns: DataTableColumn<AdminDraftSummaryDTO>[] = [
    {
      key: 'product',
      header: 'Product & Artwork',
      cell: (draft) => (
        <div className="min-w-0 space-y-0.5">
          <p className="font-medium text-foreground">{draft.productName}</p>
          <p className="truncate text-xs text-muted-foreground">{draft.artworkFileName}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cell: (draft) => (
        <Link
          to={`/dashboard/customers/${draft.userId}`}
          onClick={(e) => e.stopPropagation()}
          className="text-sm font-medium text-primary hover:underline"
        >
          {draft.customerName ?? draft.customerEmail ?? 'View Customer'}
        </Link>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty & Total',
      cell: (draft) => (
        <div className="space-y-0.5 tabular-nums">
          <p className="text-sm font-medium text-foreground">
            {formatMoney(draft.breakdown.total, draft.breakdown.currency)}
          </p>
          <p className="text-xs text-muted-foreground">{draft.quantity.toLocaleString()} pcs</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Workflow State',
      cell: (draft) => {
        const workflow = getDraftWorkflowMeta(draft.status);
        return (
          <div className="space-y-1">
            <Badge variant="outline" className={workflow.badgeClass}>
              {workflow.label}
            </Badge>
            <p className="text-xs text-muted-foreground">{workflow.readiness}</p>
          </div>
        );
      },
    },
    {
      key: 'proof',
      header: 'Proof Version',
      cell: (draft) => {
        const latest = draft.latestProof;
        if (!latest) {
          return <span className="text-xs text-muted-foreground">Not published</span>;
        }
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary">
              v{latest.versionNumber} · {latest.status.replaceAll('_', ' ')}
            </Badge>
            {latest.changeRequestNote && (
              <Badge
                variant="outline"
                className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
              >
                <AlertTriangle className="size-3" aria-hidden="true" />
                Changes requested
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-12 text-right',
      cellClassName: 'text-right',
      cell: (draft) => {
        const canPublish = draft.status !== 'paid' && draft.status !== 'cancelled';
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Actions for ${draft.productName}`}
                  />
                }
              >
                <MoreHorizontal className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onClick={() => setDetailDraft(draft)}>
                  <Eye className="size-4" />
                  <span>Inspect details &amp; history</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => void handleViewArtwork(draft.id)}>
                  <ExternalLink className="size-4" />
                  <span>View private artwork</span>
                </DropdownMenuItem>
                {canPublish && (
                  <DropdownMenuItem onClick={() => setPublishDraft(draft)}>
                    <Send className="size-4" />
                    <span>
                      {draft.latestProof?.status === 'pending'
                        ? 'Publish proof ready'
                        : 'Publish new proof version'}
                    </span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate(`/dashboard/customers/${draft.userId}`)}>
                  <User className="size-4" />
                  <span>View customer profile</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

  return (
    <Section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Heading
          title="Drafts & Prepress Proofs"
          description="Inspect private customer artwork and publish prepress proofs so customers can approve and check out."
          badge={data?.items.length}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {customerId && (
        <div className="flex items-center">
          <Badge variant="outline" className="gap-1.5 border-primary/25 bg-primary/10 text-primary">
            <span>Filtered to customer drafts</span>
            <Link to={`/dashboard/customers/${customerId}`} className="underline">
              View profile
            </Link>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="ml-0.5 rounded-full hover:text-primary/70"
              aria-label="Clear customer filter"
            >
              <X className="size-3" />
            </button>
          </Badge>
        </div>
      )}

      {isError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error instanceof Error ? error.message : 'Failed to load drafts.'}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          getRowKey={(draft) => draft.id}
          isLoading={isLoading}
          onRowClick={(draft) => setDetailDraft(draft)}
          emptyState={
            <Empty className="border-0 py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox />
                </EmptyMedia>
                <EmptyTitle>No customer draft orders yet</EmptyTitle>
                <EmptyDescription>
                  Drafts appear here once customers upload artwork and request a proof.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  Refresh
                </Button>
              </EmptyContent>
            </Empty>
          }
        />
      )}

      <DraftDetailDialog
        draft={detailDraft}
        open={Boolean(detailDraft)}
        onOpenChange={(open) => {
          if (!open) setDetailDraft(null);
        }}
        onViewArtwork={(draftId) => void handleViewArtwork(draftId)}
        onViewProofFile={(draftId, proofVersionId) =>
          void handleViewProofFile(draftId, proofVersionId)
        }
        onPublishProof={(draft) => setPublishDraft(draft)}
        isLoadingArtwork={signedUrlMutation.isPending}
        isLoadingProof={proofSignedUrlMutation.isPending}
      />

      <PublishProofDialog
        draft={publishDraft}
        open={Boolean(publishDraft)}
        onOpenChange={(open) => {
          if (!open) setPublishDraft(null);
        }}
        onConfirmStatusOnly={handlePublishStatusOnly}
        onConfirmWithFile={handleUploadAndPublishProof}
        isSubmitting={publishMutation.isPending || uploadProofMutation.isPending}
      />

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

export default DraftsList;
