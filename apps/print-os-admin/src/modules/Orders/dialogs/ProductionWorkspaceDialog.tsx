import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { AdminOrderSummaryDTO, ProductionOutputFormat } from '@print-os/api-contract';
import { AlertCircle, Download, Eye, FileCog, Lock, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { FilePreviewDialog, PageLoader, type PreviewFileData } from '@/shared';
import {
  useGenerateProductionFilesMutation,
  useProductionArtifactSignedUrlMutation,
  useProductionWorkspaceQuery,
} from '../hooks/useAdminOrders';

export interface ProductionWorkspaceDialogProps {
  order: AdminOrderSummaryDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FORMAT_LABELS: Record<ProductionOutputFormat, string> = {
  both: 'PDF + PNG (High-res)',
  pdf: 'PDF only (Bleed & trim)',
  png: 'PNG only (Configured DPI)',
};

export function ProductionWorkspaceDialog({
  order,
  open,
  onOpenChange,
}: ProductionWorkspaceDialogProps) {
  const [outputFormat, setOutputFormat] = useState<ProductionOutputFormat>('both');
  const [csvText, setCsvText] = useState('');
  const [previewFile, setPreviewFile] = useState<PreviewFileData | null>(null);

  const { data, isLoading, isError, error, refetch } = useProductionWorkspaceQuery(
    order?.id ?? '',
    open && Boolean(order),
  );
  const generateMutation = useGenerateProductionFilesMutation();
  const signedUrlMutation = useProductionArtifactSignedUrlMutation();

  if (!order) return null;

  const handleCsvFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await generateMutation.mutateAsync({
        orderId: order.id,
        outputFormat,
        variableDataCsv: csvText.trim() || undefined,
      });
      toast.success('Production file generation queued.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to queue production generation.');
    }
  };

  const handleDownloadArtifact = async (artifactId: string, preview = false) => {
    try {
      const res = await signedUrlMutation.mutateAsync({ orderId: order.id, artifactId });
      if (preview) {
        setPreviewFile({ ...res, title: `Production Output · ${order.orderNumber}` });
      } else {
        window.open(res.url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to access production artifact.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2.5 pr-8">
            <DialogTitle className="font-medium">
              Production Files · {order.orderNumber}
            </DialogTitle>
            {data?.downloadsUnlocked ? (
              <Badge
                variant="outline"
                className="border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              >
                Proof v{data.latestProofVersionNumber} Approved
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
              >
                <Lock className="size-3" aria-hidden="true" />
                Locked
              </Badge>
            )}
          </div>
          <DialogDescription>
            {order.productName} · Printer-ready PDF/PNG artifacts
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <PageLoader label="Loading production workspace..." />
        ) : isError || !data ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertDescription className="flex items-center justify-between gap-2">
              <span>{error instanceof Error ? error.message : 'Failed to load workspace.'}</span>
              <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            {!data.hasConfirmedSpec && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{data.specBlockerReason}</AlertDescription>
              </Alert>
            )}

            {!data.downloadsUnlocked && data.downloadLockReason && (
              <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                <Lock />
                <AlertDescription>{data.downloadLockReason}</AlertDescription>
              </Alert>
            )}

            <form
              onSubmit={handleGenerate}
              className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground mb-2">Output format</Label>
                  <Select
                    value={outputFormat}
                    onValueChange={(val) => {
                      if (val) setOutputFormat(val as ProductionOutputFormat);
                    }}
                  >
                    <SelectTrigger
                      className="w-full border-border bg-background"
                      aria-label="Output format"
                    >
                      <SelectValue>{FORMAT_LABELS[outputFormat]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="both">{FORMAT_LABELS.both}</SelectItem>
                      <SelectItem value="pdf">{FORMAT_LABELS.pdf}</SelectItem>
                      <SelectItem value="png">{FORMAT_LABELS.png}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="submit"
                  className="h-10 shrink-0 px-4"
                  disabled={
                    !data.hasConfirmedSpec || !data.downloadsUnlocked || generateMutation.isPending
                  }
                >
                  <FileCog className="size-4" aria-hidden="true" />
                  {generateMutation.isPending ? 'Queuing...' : 'Generate Production Files'}
                </Button>
              </div>

              {data.allowVariableData && (
                <div className="space-y-2 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label htmlFor="var-csv-file" className="text-xs text-muted-foreground">
                      Variable-data CSV (optional — one output per row)
                    </Label>
                    <Input
                      id="var-csv-file"
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvFile}
                      className="h-8 w-auto text-xs"
                    />
                  </div>
                  <Textarea
                    placeholder="Paste CSV with header matching template placeholder keys..."
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    rows={3}
                  />
                </div>
              )}
            </form>

            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-foreground">
                  Generation Jobs ({data.jobs.length})
                </p>
                <Button type="button" variant="outline" size="xs" onClick={() => refetch()}>
                  <RefreshCw className="size-3" aria-hidden="true" />
                  Refresh
                </Button>
              </div>

              {data.jobs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/20 py-6 text-center text-xs text-muted-foreground">
                  No production files generated for this order yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.jobs.map((job) => (
                    <div
                      key={job.id}
                      className="space-y-2 rounded-2xl border border-border/80 p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant={job.status === 'failed' ? 'destructive' : 'secondary'}>
                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                          </Badge>
                          <span className="font-medium text-foreground">
                            Proof v{job.approvedProofVersionNumber} ·{' '}
                            {job.outputFormat.toUpperCase()}
                            {job.hasVariableData ? ` · ${job.variableDataRowCount} rows` : ''}
                          </span>
                        </div>
                        <span className="text-muted-foreground">
                          {new Date(job.createdAt).toLocaleString()}
                        </span>
                      </div>

                      {job.errorMessage && (
                        <Alert variant="destructive">
                          <AlertCircle />
                          <AlertDescription>{job.errorMessage}</AlertDescription>
                        </Alert>
                      )}

                      {job.artifacts.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {job.artifacts.map((art) => (
                            <div
                              key={art.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/25 px-3 py-2"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-medium text-foreground">
                                  {art.fileName}
                                </p>
                                <p className="text-muted-foreground">
                                  {art.widthMm}×{art.heightMm} mm (bleed {art.bleedMm} mm) ·{' '}
                                  {art.dpi} DPI · {(art.sizeBytes / 1024).toFixed(1)} KB
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={!data.downloadsUnlocked || signedUrlMutation.isPending}
                                  onClick={() => void handleDownloadArtifact(art.id, true)}
                                >
                                  <Eye className="size-3.5" aria-hidden="true" />
                                  Preview
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={!data.downloadsUnlocked || signedUrlMutation.isPending}
                                  onClick={() => void handleDownloadArtifact(art.id, false)}
                                >
                                  <Download className="size-3.5" aria-hidden="true" />
                                  Download
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>

      <FilePreviewDialog
        file={previewFile}
        open={Boolean(previewFile)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPreviewFile(null);
        }}
      />
    </Dialog>
  );
}
