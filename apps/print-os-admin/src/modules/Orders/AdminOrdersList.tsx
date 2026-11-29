import type { OrderStatus } from '@print-os/api-contract';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  useAdminOrdersQuery,
  useConfirmTestPaymentMutation,
  useUpdateOrderStatusMutation,
} from './hooks/useAdminOrders';

const FULFILLMENT_STATUSES: OrderStatus[] = [
  'awaiting_payment',
  'paid',
  'payment_failed',
  'in_production',
  'shipped',
  'completed',
  'cancelled',
];

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function AdminOrdersList() {
  const { data, isLoading, isError, error, refetch } = useAdminOrdersQuery();
  const updateStatusMutation = useUpdateOrderStatusMutation();
  const confirmPaymentMutation = useConfirmTestPaymentMutation();

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ orderId, status });
      toast.success(`Order updated to "${status.replaceAll('_', ' ')}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleConfirmTestPayment = async (orderId: string) => {
    try {
      await confirmPaymentMutation.mutateAsync(orderId);
      toast.success('Test payment confirmed via idempotent webhook.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to confirm test payment.');
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-foreground">Orders</h1>
          <p className="text-sm text-muted-foreground">
            Track customer orders, confirm test-mode payments, and advance production status.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading orders...
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
          {error instanceof Error ? error.message : 'Failed to load orders.'}
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No customer orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {data.items.map((ord) => (
            <div
              key={ord.id}
              className="rounded-xl border border-border bg-card p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-medium text-foreground">{ord.orderNumber}</span>
                  <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground capitalize">
                    {ord.status.replaceAll('_', ' ')}
                  </span>
                  <span className="text-xs text-muted-foreground">{ord.paymentProvider}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {ord.productName} · {ord.quantity.toLocaleString()} pcs ·{' '}
                  {formatMoney(ord.breakdown.total, ord.breakdown.currency)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {ord.shippingAddress.fullName} ({ord.shippingAddress.email}) ·{' '}
                  {ord.shippingAddress.city}, {ord.shippingAddress.state}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {ord.paymentProvider === 'test_webhook' && ord.status === 'awaiting_payment' && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={confirmPaymentMutation.isPending}
                    onClick={() => handleConfirmTestPayment(ord.id)}
                  >
                    Confirm Test Payment
                  </Button>
                )}

                <select
                  aria-label={`Status for ${ord.orderNumber}`}
                  value={ord.status}
                  disabled={updateStatusMutation.isPending}
                  onChange={(e) => handleStatusChange(ord.id, e.target.value as OrderStatus)}
                  className="h-9 rounded-md border border-input bg-background px-3 text-xs text-foreground"
                >
                  {FULFILLMENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replaceAll('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminOrdersList;
