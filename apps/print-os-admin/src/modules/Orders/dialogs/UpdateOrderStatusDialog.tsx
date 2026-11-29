import { useState, type FormEvent } from 'react';
import type { AdminOrderSummaryDTO, OrderStatus } from '@print-os/api-contract';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getOrderWorkflowMeta } from '../workflow-state';

const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  awaiting_payment: ['cancelled'],
  payment_failed: ['cancelled'],
  paid: ['in_production', 'cancelled'],
  in_production: ['shipped', 'completed', 'cancelled'],
  shipped: ['completed'],
  completed: [],
  cancelled: [],
};

export interface UpdateOrderStatusDialogProps {
  order: AdminOrderSummaryDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (orderId: string, status: OrderStatus) => Promise<void>;
  isSubmitting?: boolean;
}

export function UpdateOrderStatusDialog({
  order,
  open,
  onOpenChange,
  onConfirm,
  isSubmitting = false,
}: UpdateOrderStatusDialogProps) {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | null>(null);

  if (!order) return null;

  const currentMeta = getOrderWorkflowMeta(order.status);
  const allowedNext = ALLOWED_ORDER_TRANSITIONS[order.status];
  const nextStatus = selectedStatus ?? allowedNext[0] ?? order.status;
  const nextMeta = getOrderWorkflowMeta(nextStatus);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (allowedNext.length === 0) return;
    await onConfirm(order.id, nextStatus);
    setSelectedStatus(null);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setSelectedStatus(null);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Update Order Status</DialogTitle>
            <DialogDescription>
              {order.orderNumber} · {order.productName}
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Current:</span>
            <Badge variant="outline" className={currentMeta.badgeClass}>
              {currentMeta.label}
            </Badge>
          </div>

          {(order.status === 'awaiting_payment' || order.status === 'payment_failed') && (
            <Alert>
              <AlertCircle />
              <AlertDescription>
                Payment state is gateway-driven. Unpaid orders cannot be marked Paid from the status
                selector.
              </AlertDescription>
            </Alert>
          )}

          {allowedNext.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              This order is in a terminal state ({currentMeta.label}) and cannot transition further.
            </p>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Allowed next fulfillment status
              </label>
              <Select
                value={nextStatus}
                onValueChange={(val) => {
                  if (val) setSelectedStatus(val as OrderStatus);
                }}
              >
                <SelectTrigger className="w-full" aria-label="Select new order status">
                  <SelectValue>{nextMeta.label}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {allowedNext.map((st) => (
                    <SelectItem key={st} value={st}>
                      {getOrderWorkflowMeta(st).label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{nextMeta.readiness}</p>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            {allowedNext.length > 0 && (
              <Button type="submit" disabled={isSubmitting || nextStatus === order.status}>
                {isSubmitting ? 'Updating...' : 'Save Status'}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
