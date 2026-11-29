import type { DraftOrderStatus, OrderStatus } from '@print-os/api-contract';

export interface WorkflowBadgeMeta {
  label: string;
  readiness: string;
  badgeClass: string;
}

export function getDraftWorkflowMeta(status: DraftOrderStatus): WorkflowBadgeMeta {
  switch (status) {
    case 'pending_proof':
      return {
        label: 'Awaiting artwork / proof',
        readiness: 'Ready for prepress review',
        badgeClass: 'border-primary/25 bg-primary/10 text-primary',
      };
    case 'proof_ready':
      return {
        label: 'Proof ready',
        readiness: 'Waiting on customer approval',
        badgeClass: 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300',
      };
    case 'changes_requested':
      return {
        label: 'Customer changes requested',
        readiness: 'Needs revised proof',
        badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300',
      };
    case 'proof_approved':
      return {
        label: 'Approved',
        readiness: 'Ready for customer checkout',
        badgeClass:
          'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      };
    case 'paid':
      return {
        label: 'Paid',
        readiness: 'Converted to paid order',
        badgeClass:
          'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        readiness: 'Draft closed',
        badgeClass: 'border-destructive/30 bg-destructive/10 text-destructive',
      };
  }
}

export function getOrderWorkflowMeta(status: OrderStatus): WorkflowBadgeMeta {
  switch (status) {
    case 'awaiting_payment':
      return {
        label: 'Awaiting payment',
        readiness: 'Waiting for payment confirmation',
        badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300',
      };
    case 'paid':
      return {
        label: 'Paid',
        readiness: 'Ready to start production',
        badgeClass:
          'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      };
    case 'payment_failed':
      return {
        label: 'Payment failed',
        readiness: 'Requires customer payment retry',
        badgeClass: 'border-destructive/30 bg-destructive/10 text-destructive',
      };
    case 'in_production':
      return {
        label: 'In production',
        readiness: 'Printing & finishing in progress',
        badgeClass: 'border-primary/25 bg-primary/10 text-primary',
      };
    case 'shipped':
      return {
        label: 'Shipped',
        readiness: 'Dispatched to customer',
        badgeClass: 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300',
      };
    case 'completed':
      return {
        label: 'Completed',
        readiness: 'Fulfilled & archived',
        badgeClass:
          'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        readiness: 'Order closed',
        badgeClass: 'border-destructive/30 bg-destructive/10 text-destructive',
      };
  }
}

export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}
