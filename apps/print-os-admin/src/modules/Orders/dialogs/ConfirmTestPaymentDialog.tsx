import type { AdminOrderSummaryDTO } from '@print-os/api-contract';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatMoney } from '../workflow-state';

export interface ConfirmTestPaymentDialogProps {
  order: AdminOrderSummaryDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (orderId: string) => Promise<void>;
  isSubmitting?: boolean;
}

export function ConfirmTestPaymentDialog({
  order,
  open,
  onOpenChange,
  onConfirm,
  isSubmitting = false,
}: ConfirmTestPaymentDialogProps) {
  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm Test Payment</DialogTitle>
          <DialogDescription>
            Confirming {order.orderNumber} for{' '}
            {formatMoney(order.breakdown.total, order.breakdown.currency)} via idempotent{' '}
            {order.paymentProvider} event.
          </DialogDescription>
        </DialogHeader>

        <p className="text-xs text-muted-foreground">
          This records a captured test payment transaction and marks both the order and its linked
          draft as Paid so production can begin.
        </p>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" disabled={isSubmitting} onClick={() => void onConfirm(order.id)}>
            {isSubmitting ? 'Confirming...' : 'Confirm Test Payment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
