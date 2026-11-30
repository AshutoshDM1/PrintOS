import { useState } from 'react';
import { useNavigate } from 'react-router';
import { RefreshCw } from 'lucide-react';
import type { CustomerSummaryDTO } from '@print-os/api-contract';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DataTable, type DataTableColumn, Heading, Section } from '@/shared';
import { useCustomersQuery } from './hooks/useCustomers';

const CUSTOMER_COLUMNS: DataTableColumn<CustomerSummaryDTO>[] = [
  {
    key: 'customer',
    header: 'Customer',
    cell: (customer) => <span className="font-medium text-foreground">{customer.fullName}</span>,
  },
  {
    key: 'email',
    header: 'Email',
    cell: (customer) => <span className="text-muted-foreground">{customer.email}</span>,
  },
  {
    key: 'company',
    header: 'Company',
    cell: (customer) => (
      <span className="text-muted-foreground">{customer.companyName ?? '—'}</span>
    ),
  },
  {
    key: 'phone',
    header: 'Phone',
    cell: (customer) => <span className="text-muted-foreground">{customer.phone ?? '—'}</span>,
  },
  {
    key: 'joined',
    header: 'Joined',
    cell: (customer) => (
      <span className="text-muted-foreground">
        {new Date(customer.createdAt).toLocaleDateString()}
      </span>
    ),
  },
];

export function CustomersList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, isError, error, refetch } = useCustomersQuery({
    search: search.trim() || undefined,
    page,
    limit,
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / limit)) : 1;

  return (
    <Section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Heading
          title="Customers"
          description="Search and manage PrintOS customer profiles, addresses, and staff notes."
          badge={data?.total}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full space-y-1 sm:w-72">
            <p className="text-xs text-muted-foreground">
              Search by name, email, company, or phone
            </p>
            <Input
              type="search"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Search customers"
            />
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {isError ? (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
          {error instanceof Error ? error.message : 'Failed to load customers.'}
        </div>
      ) : (
        <div className="space-y-4">
          <DataTable
            columns={CUSTOMER_COLUMNS}
            data={data?.items ?? []}
            getRowKey={(customer) => customer.userId}
            isLoading={isLoading}
            onRowClick={(customer) => navigate(`/dashboard/customers/${customer.userId}`)}
            emptyState={<p className="text-sm text-muted-foreground">No customers found.</p>}
          />

          {data && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {data.page} of {totalPages} ({data.total} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Section>
  );
}

export default CustomersList;
