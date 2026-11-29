import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import type { ArchivedJobItemDTO } from '@print-os/api-contract';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  Eye,
  Inbox,
  MoreHorizontal,
  RefreshCw,
} from 'lucide-react';
import { Calendar, type DateRange } from '@/components/easy-ui/calendar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { orpc } from '@/lib/orpc';
import { useCatalogCategoriesQuery } from '@/modules/Orders/hooks/useAdminOrders';
import { formatMoney } from '@/modules/Orders/workflow-state';
import { DataTable, type DataTableColumn, Heading, Section } from '@/shared';
import { ArchiveDetailDialog } from './dialogs/ArchiveDetailDialog';

function formatDateParam(date: Date | null): string | undefined {
  if (!date) return undefined;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ArchiveList() {
  const [search, setSearch] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [page, setPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState<ArchivedJobItemDTO | null>(null);
  const limit = 20;

  const dateFrom = formatDateParam(dateRange.from);
  const dateTo = formatDateParam(dateRange.to);

  const { data: categoriesData } = useCatalogCategoriesQuery();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'admin-reports',
      'archive',
      {
        search: search.trim() || undefined,
        categorySlug: categorySlug || undefined,
        dateFrom,
        dateTo,
        page,
        limit,
      },
    ],
    queryFn: () =>
      orpc.adminReports.searchArchive({
        search: search.trim() || undefined,
        categorySlug: categorySlug || undefined,
        dateFrom,
        dateTo,
        page,
        limit,
      }),
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  const selectedCategoryLabel = categorySlug
    ? (categoriesData?.items.find((c) => c.slug === categorySlug)?.name ?? categorySlug)
    : 'All categories';

  const columns: DataTableColumn<ArchivedJobItemDTO>[] = [
    {
      key: 'order',
      header: 'Completed Job',
      cell: (item) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">{item.orderNumber}</p>
          <p className="text-xs text-muted-foreground">
            Completed {new Date(item.completedAt).toLocaleDateString()}
          </p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cell: (item) => (
        <Link
          to={`/dashboard/customers/${item.userId}`}
          onClick={(e) => e.stopPropagation()}
          className="text-sm font-medium text-primary hover:underline"
        >
          {item.customerName ?? item.shippingAddress.fullName}
        </Link>
      ),
    },
    {
      key: 'product',
      header: 'Product',
      cell: (item) => (
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-foreground">{item.productName}</p>
          <p className="text-xs text-muted-foreground">
            {item.categorySlug} · {item.quantity.toLocaleString()} pcs
          </p>
        </div>
      ),
    },
    {
      key: 'proof',
      header: 'Proof & Files',
      cell: (item) => (
        <div className="flex flex-wrap gap-1.5">
          {item.approvedProofVersionNumber ? (
            <Badge variant="secondary">Proof v{item.approvedProofVersionNumber}</Badge>
          ) : (
            <Badge variant="outline">No proof</Badge>
          )}
          <Badge variant="outline">
            {item.productionArtifactCount} {item.productionArtifactCount === 1 ? 'file' : 'files'}
          </Badge>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      cell: (item) => (
        <span className="font-medium text-foreground tabular-nums">
          {formatMoney(item.breakdown.total, item.breakdown.currency)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-12 text-right',
      cellClassName: 'text-right',
      cell: (item) => (
        <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${item.orderNumber}`}
                />
              }
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedItem(item)}>
                <Eye className="size-4" />
                <span>Inspect snapshot</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <Section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Heading
          title="Completed-Job Archive"
          description="Search completed jobs with retained configurations, approved proof versions, and production files."
          badge={data?.total}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      <Card size="sm">
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Search by order #, customer, product, or artwork
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            <Input
              type="search"
              placeholder="Search archive..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            <Select
              value={categorySlug || 'all'}
              onValueChange={(val) => {
                setCategorySlug(!val || val === 'all' ? '' : val);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full" aria-label="Filter archive by category">
                <SelectValue>{selectedCategoryLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {(categoriesData?.items ?? []).map((cat) => (
                  <SelectItem key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-10 gap-2 font-normal"
                  >
                    <CalendarIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    <span>
                      {dateRange.from && dateRange.to
                        ? `${dateRange.from.toLocaleDateString()} – ${dateRange.to.toLocaleDateString()}`
                        : 'Completion date range'}
                    </span>
                  </Button>
                }
              />
              <PopoverContent align="end" className="w-auto p-3">
                <Calendar
                  mode="range"
                  value={dateRange}
                  onChange={(range) => {
                    setDateRange(range);
                    setPage(1);
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {isError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>
            {error instanceof Error ? error.message : 'Failed to load archive.'}
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-4">
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            getRowKey={(item) => item.id}
            isLoading={isLoading}
            onRowClick={(item) => setSelectedItem(item)}
            emptyState={
              <Empty className="border-0 py-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Inbox />
                  </EmptyMedia>
                  <EmptyTitle>No completed jobs archived</EmptyTitle>
                  <EmptyDescription>
                    Orders marked Completed appear here with their proof and production file
                    history.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            }
          />

          {data && data.items.length > 0 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {data.page} of {totalPages} ({data.total} archived)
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

      <ArchiveDetailDialog
        item={selectedItem}
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      />
    </Section>
  );
}

export default ArchiveList;
