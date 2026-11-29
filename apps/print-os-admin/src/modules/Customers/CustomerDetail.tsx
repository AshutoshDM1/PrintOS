import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { Button, buttonVariants } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  formatMoney,
  getDraftWorkflowMeta,
  getOrderWorkflowMeta,
} from '@/modules/Orders/workflow-state';
import { Heading, PageLoader, Section } from '@/shared';
import { useAddCustomerNoteMutation, useCustomerDetailQuery } from './hooks/useCustomers';

export function CustomerDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading, isError, error } = useCustomerDetailQuery(id);
  const addNoteMutation = useAddCustomerNoteMutation(id);
  const [noteText, setNoteText] = useState('');

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;
    await addNoteMutation.mutateAsync(trimmed);
    setNoteText('');
  };

  if (isLoading) {
    return (
      <Section>
        <PageLoader label="Loading customer details..." />
      </Section>
    );
  }

  if (isError || !data) {
    return (
      <Section>
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
          {error instanceof Error ? error.message : 'Customer not found.'}
        </div>
      </Section>
    );
  }

  return (
    <Section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Heading title={data.fullName} description={data.email} />
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/dashboard/drafts?customerId=${data.userId}`}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            View Drafts ({data.orderStats.totalDrafts})
          </Link>
          <Link
            to={`/dashboard/orders?customerId=${data.userId}`}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            View Orders ({data.orderStats.totalOrders})
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Orders</p>
          <p className="mt-1 text-2xl font-medium text-foreground tabular-nums">
            {data.orderStats.totalOrders}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Active &amp; Past Drafts</p>
          <p className="mt-1 text-2xl font-medium text-foreground tabular-nums">
            {data.orderStats.totalDrafts}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Paid Spend</p>
          <p className="mt-1 text-2xl font-medium text-foreground tabular-nums">
            {formatMoney(data.orderStats.totalSpent, data.orderStats.currency)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5 space-y-3">
          <h2 className="text-base font-medium text-foreground">Profile</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Full Name</dt>
              <dd className="text-foreground">{data.fullName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Company</dt>
              <dd className="text-foreground">{data.companyName ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="text-foreground">{data.phone ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Joined</dt>
              <dd className="text-foreground">{new Date(data.createdAt).toLocaleDateString()}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-3">
          <h2 className="text-base font-medium text-foreground">Saved Addresses</h2>
          {data.addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved addresses.</p>
          ) : (
            <div className="space-y-3">
              {data.addresses.map((addr) => (
                <div key={addr.id} className="rounded-md border border-border p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="rounded bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ''}
                  </p>
                  <p className="text-muted-foreground">
                    {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-foreground">Orders</h2>
            <Link
              to={`/dashboard/orders?customerId=${data.userId}`}
              className="text-xs text-primary hover:underline"
            >
              Open in queue →
            </Link>
          </div>
          {data.orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders placed yet.</p>
          ) : (
            <div className="space-y-3">
              {data.orders.map((ord) => {
                const workflow = getOrderWorkflowMeta(ord.status);
                return (
                  <div
                    key={ord.id}
                    className="rounded-md border border-border p-3 text-sm space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        to={`/dashboard/orders?customerId=${data.userId}&search=${encodeURIComponent(ord.orderNumber)}`}
                        className="font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {ord.orderNumber}
                      </Link>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${workflow.badgeClass}`}
                      >
                        {workflow.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {ord.productName} · {ord.quantity.toLocaleString()} pcs ·{' '}
                      {formatMoney(ord.total, ord.currency)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {workflow.readiness} · {new Date(ord.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-foreground">Drafts &amp; Prepress</h2>
            <Link
              to={`/dashboard/drafts?customerId=${data.userId}`}
              className="text-xs text-primary hover:underline"
            >
              Open in drafts →
            </Link>
          </div>
          {data.drafts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No drafts created yet.</p>
          ) : (
            <div className="space-y-3">
              {data.drafts.map((d) => {
                const workflow = getDraftWorkflowMeta(d.status);
                return (
                  <div
                    key={d.id}
                    className="rounded-md border border-border p-3 text-sm space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        to={`/dashboard/drafts?customerId=${data.userId}`}
                        className="font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {d.productName}
                      </Link>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${workflow.badgeClass}`}
                      >
                        {workflow.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {d.quantity.toLocaleString()} pcs · {formatMoney(d.total, d.currency)}
                      {d.latestProofVersion ? ` · Proof v${d.latestProofVersion}` : ''}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {workflow.readiness} · Updated {new Date(d.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-5 space-y-4">
        <h2 className="text-base font-medium text-foreground">Staff Notes</h2>
        <form onSubmit={handleAddNote} className="space-y-3">
          <Textarea
            placeholder="Add a private staff note..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            rows={3}
          />
          <Button type="submit" size="sm" disabled={addNoteMutation.isPending || !noteText.trim()}>
            {addNoteMutation.isPending ? 'Saving...' : 'Add Note'}
          </Button>
        </form>

        {data.notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No staff notes yet.</p>
        ) : (
          <div className="space-y-3">
            {data.notes.map((note) => (
              <div key={note.id} className="rounded-md border border-border p-3 text-sm">
                <p className="whitespace-pre-wrap text-foreground">{note.note}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {note.createdByName ?? 'Staff'} · {new Date(note.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
