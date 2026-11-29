import { useState, type FormEvent } from 'react';
import type { AdminOrderSummaryDTO, OrderStatus } from '@print-os/api-contract';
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

const FULFILLMENT_STATUSES: OrderStatus[] = [
  'awaiting_payment',
  'paid',
  'payment_failed',
  'in_production',
  'shipped',
  'completed',
  'cancelled',
];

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
  const nextStatus = selectedStatus ?? order.status;
  const nextMeta = getOrderWorkflowMeta(nextStatus);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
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

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">New fulfillment status</label>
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
                {FULFILLMENT_STATUSES.map((st) => (
                  <SelectItem key={st} value={st}>
                    {getOrderWorkflowMeta(st).label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{nextMeta.readiness}</p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || nextStatus === order.status}>
              {isSubmitting ? 'Updating...' : 'Save Status'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
