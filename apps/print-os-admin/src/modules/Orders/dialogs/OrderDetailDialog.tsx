import { Link } from 'react-router';
import type { AdminOrderSummaryDTO } from '@print-os/api-contract';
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
import { formatMoney, getOrderWorkflowMeta } from '../workflow-state';

export interface OrderDetailDialogProps {
  order: AdminOrderSummaryDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateStatus: (order: AdminOrderSummaryDTO) => void;
  onConfirmTestPayment: (order: AdminOrderSummaryDTO) => void;
  onOpenProduction: (order: AdminOrderSummaryDTO) => void;
}

export function OrderDetailDialog({
  order,
  open,
  onOpenChange,
  onUpdateStatus,
  onConfirmTestPayment,
  onOpenProduction,
}: OrderDetailDialogProps) {
  if (!order) return null;

  const workflow = getOrderWorkflowMeta(order.status);
  const displayCustomerName = order.customerName ?? order.shippingAddress.fullName;
  const displayCustomerEmail = order.customerEmail ?? order.shippingAddress.email;
  const canConfirmTestPayment =
    order.paymentProvider === 'test_webhook' && order.status === 'awaiting_payment';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <DialogTitle>{order.orderNumber}</DialogTitle>
            <Badge variant="outline" className={workflow.badgeClass}>
              {workflow.label}
            </Badge>
          </div>
          <DialogDescription>
            {order.productName} ({order.categorySlug}) · {workflow.readiness}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-border bg-muted/30 p-3.5 text-xs sm:grid-cols-2">
            <div className="space-y-0.5">
              <p className="text-muted-foreground">Customer</p>
              <Link
                to={`/dashboard/customers/${order.userId}`}
                className="inline-block font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              >
                {displayCustomerName}
              </Link>
              <p className="text-muted-foreground">{displayCustomerEmail}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-muted-foreground">Shipping Snapshot</p>
              <p className="font-medium text-foreground">{order.shippingAddress.fullName}</p>
              <p className="text-muted-foreground">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              </p>
              <p className="text-muted-foreground">
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
              </p>
            </div>
          </div>

          {order.selectedOptions.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-foreground">Configuration &amp; Artwork</p>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline">{order.artworkFileName}</Badge>
                {order.selectedOptions.map((opt) => (
                  <Badge key={`${opt.groupKey}-${opt.value}`} variant="secondary">
                    {opt.groupLabel}: {opt.label}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-border p-3.5 space-y-1.5 text-xs tabular-nums">
            <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
              <span className="font-medium text-foreground">Payment &amp; Breakdown</span>
              <Badge variant="outline" className="capitalize">
                {order.paymentProvider.replaceAll('_', ' ')}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {order.quantity.toLocaleString()} pcs ×{' '}
                {formatMoney(order.breakdown.unitPrice, order.breakdown.currency)}
              </span>
              <span className="text-foreground">
                {formatMoney(order.breakdown.subtotal, order.breakdown.currency)}
              </span>
            </div>
            {order.breakdown.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
                <span>{order.breakdown.discountLabel ?? 'Volume discount'}</span>
                <span>
                  -{formatMoney(order.breakdown.discountAmount, order.breakdown.currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Tax ({Math.round(order.breakdown.taxRate * 100)}%)
              </span>
              <span className="text-foreground">
                {formatMoney(order.breakdown.taxAmount, order.breakdown.currency)}
              </span>
            </div>
            <div className="flex justify-between pt-1.5 font-medium text-foreground">
              <span>Total ({order.paymentProvider})</span>
              <span>{formatMoney(order.breakdown.total, order.breakdown.currency)}</span>
            </div>
            {order.paidAt && (
              <p className="text-muted-foreground">
                Paid at {new Date(order.paidAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              onOpenProduction(order);
            }}
          >
            Production Files
          </Button>
          {canConfirmTestPayment && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                onOpenChange(false);
                onConfirmTestPayment(order);
              }}
            >
              Confirm Test Payment
            </Button>
          )}
          <Button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onUpdateStatus(order);
            }}
          >
            Update Status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
