import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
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
    return <div className="p-6 text-sm text-muted-foreground">Loading customer details...</div>;
  }

  if (isError || !data) {
    return (
      <div className="space-y-4 p-6">
        <Link to="/dashboard/customers" className="text-sm text-primary hover:underline">
          ← Back to Customers
        </Link>
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
          {error instanceof Error ? error.message : 'Customer not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="space-y-1">
        <Link
          to="/dashboard/customers"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to Customers
        </Link>
        <h1 className="text-2xl font-medium tracking-tight text-foreground">{data.fullName}</h1>
        <p className="text-sm text-muted-foreground">{data.email}</p>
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
    </div>
  );
}
