import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NotificationEventDTO, NotificationStatus } from '@print-os/api-contract';
import { AlertCircle, Mail, MoreHorizontal, RefreshCw, RotateCw } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { orpc } from '@/lib/orpc';
import { DataTable, type DataTableColumn, Heading, Section } from '@/shared';

function getNotificationBadge(status: NotificationStatus) {
  switch (status) {
    case 'sent':
      return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'failed':
      return 'border-destructive/30 bg-destructive/10 text-destructive';
    case 'pending':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300';
  }
}

export function NotificationsList() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<NotificationStatus | ''>('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['notifications', { status: statusFilter || undefined, page, limit }],
    queryFn: () =>
      orpc.notifications.list({
        status: statusFilter || undefined,
        page,
        limit,
      }),
  });

  const retryMutation = useMutation({
    mutationFn: (id: string) => orpc.notifications.retry({ id }),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      if (updated.status === 'sent') {
        toast.success('Notification delivered.');
      } else {
        toast.error(updated.lastError ?? 'Retry failed.');
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Retry failed.');
    },
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  const selectedStatusLabel = statusFilter
    ? statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)
    : 'All statuses';

  const columns: DataTableColumn<NotificationEventDTO>[] = [
    {
      key: 'event',
      header: 'Event & Subject',
      cell: (n) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">{n.subject}</p>
          <p className="text-xs text-muted-foreground">
            {n.eventType} · {n.recipientEmail}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Delivery State',
      cell: (n) => (
        <div className="space-y-1">
          <Badge variant="outline" className={getNotificationBadge(n.status)}>
            {n.status.charAt(0).toUpperCase() + n.status.slice(1)}
          </Badge>
          {n.lastError && (
            <p className="max-w-xs truncate text-xs text-destructive">{n.lastError}</p>
          )}
        </div>
      ),
    },
    {
      key: 'attempts',
      header: 'Attempts',
      cell: (n) => <span className="text-sm tabular-nums">{n.attempts}</span>,
    },
    {
      key: 'timestamp',
      header: 'Created / Sent',
      cell: (n) => (
        <span className="text-xs text-muted-foreground">
          {new Date(n.sentAt ?? n.createdAt).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-12 text-right',
      cellClassName: 'text-right',
      cell: (n) =>
        n.status !== 'sent' ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${n.id}`}
                />
              }
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem
                disabled={retryMutation.isPending}
                onClick={() => retryMutation.mutate(n.id)}
              >
                <RotateCw className="size-4" />
                <span>Retry delivery</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null,
    },
  ];

  return (
    <Section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Heading
          title="Email Notifications"
          description="Track idempotent transactional email events and retry failed deliveries."
          badge={data?.total}
        />
        <div className="flex items-center gap-2">
          <Select
            value={statusFilter || 'all'}
            onValueChange={(val) => {
              setStatusFilter(!val || val === 'all' ? '' : (val as NotificationStatus));
              setPage(1);
            }}
          >
            <SelectTrigger size="sm" className="h-9 min-w-36" aria-label="Filter notifications">
              <SelectValue>{selectedStatusLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {isError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>
            {error instanceof Error ? error.message : 'Failed to load notifications.'}
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-4">
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            getRowKey={(n) => n.id}
            isLoading={isLoading}
            emptyState={
              <Empty className="border-0 py-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Mail />
                  </EmptyMedia>
                  <EmptyTitle>No notification events yet</EmptyTitle>
                  <EmptyDescription>
                    Order confirmation, proof ready, and completion emails will appear here.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            }
          />

          {data && data.items.length > 0 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {data.page} of {totalPages} ({data.total} events)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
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

export default NotificationsList;
