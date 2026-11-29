import { Link } from 'react-router';
import type { ArchivedJobItemDTO } from '@print-os/api-contract';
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
import { formatMoney } from '@/modules/Orders/workflow-state';

export interface ArchiveDetailDialogProps {
  item: ArchivedJobItemDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ArchiveDetailDialog({ item, open, onOpenChange }: ArchiveDetailDialogProps) {
  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <DialogTitle>{item.orderNumber}</DialogTitle>
            <Badge
              variant="outline"
              className="border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            >
              Completed
            </Badge>
          </div>
          <DialogDescription>
            {item.productName} ({item.categorySlug}) · Completed{' '}
            {new Date(item.completedAt).toLocaleString()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-border bg-muted/30 p-3.5 text-xs sm:grid-cols-2">
            <div className="space-y-0.5">
              <p className="text-muted-foreground">Customer</p>
              <Link
                to={`/dashboard/customers/${item.userId}`}
                className="font-medium text-primary hover:underline"
              >
                {item.customerName ?? item.shippingAddress.fullName}
              </Link>
              <p className="text-muted-foreground">
                {item.customerEmail ?? item.shippingAddress.email}
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-muted-foreground">Shipping Snapshot</p>
              <p className="font-medium text-foreground">{item.shippingAddress.fullName}</p>
              <p className="text-muted-foreground">
                {item.shippingAddress.city}, {item.shippingAddress.state}{' '}
                {item.shippingAddress.postalCode}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-foreground">
              Retained Configuration &amp; Proof
            </p>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline">{item.artworkFileName}</Badge>
              {item.approvedProofVersionNumber && (
                <Badge variant="secondary">
                  Approved Proof v{item.approvedProofVersionNumber}
                  {item.approvedProofFileName ? ` (${item.approvedProofFileName})` : ''}
                </Badge>
              )}
              <Badge variant="secondary">
                {item.productionArtifactCount} production{' '}
                {item.productionArtifactCount === 1 ? 'file' : 'files'}
              </Badge>
            </div>
            {item.selectedOptions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.selectedOptions.map((opt) => (
                  <Badge key={`${opt.groupKey}-${opt.value}`} variant="outline">
                    {opt.groupLabel}: {opt.label}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border p-3.5 text-xs flex justify-between font-medium">
            <span>{item.quantity.toLocaleString()} pcs · Total Paid</span>
            <span>{formatMoney(item.breakdown.total, item.breakdown.currency)}</span>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Link
            to={`/dashboard/orders?search=${encodeURIComponent(item.orderNumber)}`}
            className="inline-flex h-9 items-center justify-center rounded-2xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Open in Orders
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
