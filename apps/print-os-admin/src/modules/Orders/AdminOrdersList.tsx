import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import type {
  AdminOrderSortBy,
  AdminOrderSortOrder,
  AdminOrderSummaryDTO,
  OrderStatus,
} from '@print-os/api-contract';
import {
  AlertCircle,
  ArrowDownUp,
  Calendar as CalendarIcon,
  CheckCircle2,
  Eye,
  FileCog,
  Inbox,
  Info,
  MoreHorizontal,
  RefreshCw,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Calendar, type DateRange } from '@/components/easy-ui/calendar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyContent,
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DataTable, type DataTableColumn, Heading, Section } from '@/shared';
import { ConfirmTestPaymentDialog } from './dialogs/ConfirmTestPaymentDialog';
import { OrderDetailDialog } from './dialogs/OrderDetailDialog';
import { ProductionWorkspaceDialog } from './dialogs/ProductionWorkspaceDialog';
import { UpdateOrderStatusDialog } from './dialogs/UpdateOrderStatusDialog';
import {
  useAdminOrdersQuery,
  useCatalogCategoriesQuery,
  useConfirmTestPaymentMutation,
  useUpdateOrderStatusMutation,
} from './hooks/useAdminOrders';
import { formatMoney, getOrderWorkflowMeta } from './workflow-state';

const FULFILLMENT_STATUSES: OrderStatus[] = [
  'awaiting_payment',
  'paid',
  'payment_failed',
  'in_production',
  'shipped',
  'completed',
  'cancelled',
];

const SORT_OPTIONS: { value: AdminOrderSortBy; label: string }[] = [
  { value: 'createdAt', label: 'Created date' },
  { value: 'updatedAt', label: 'Last updated' },
  { value: 'orderNumber', label: 'Order number' },
  { value: 'total', label: 'Order total' },
  { value: 'status', label: 'Status' },
];

function parseDateParam(value?: string): Date | null {
  if (!value) return null;
  const parts = value.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

function formatDateParam(date: Date | null): string | undefined {
  if (!date) return undefined;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(date: Date | null): string {
  if (!date) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function AdminOrdersList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') ?? '';
  const status = (searchParams.get('status') as OrderStatus | null) || undefined;
  const customerId = searchParams.get('customerId') || undefined;
  const categorySlug = searchParams.get('categorySlug') || undefined;
  const dateFrom = searchParams.get('dateFrom') || undefined;
  const dateTo = searchParams.get('dateTo') || undefined;
  const sortBy = (searchParams.get('sortBy') as AdminOrderSortBy | null) || 'createdAt';
  const sortOrder = (searchParams.get('sortOrder') as AdminOrderSortOrder | null) || 'desc';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const limit = 20;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);

  const [detailOrder, setDetailOrder] = useState<AdminOrderSummaryDTO | null>(null);
  const [statusOrder, setStatusOrder] = useState<AdminOrderSummaryDTO | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<AdminOrderSummaryDTO | null>(null);
  const [productionOrder, setProductionOrder] = useState<AdminOrderSummaryDTO | null>(null);

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === urlSearch) return;
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set('search', trimmed);
      } else {
        next.delete('search');
      }
      next.set('page', '1');
      setSearchParams(next, { replace: true });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [searchInput, urlSearch, searchParams, setSearchParams]);

  const updateParam = (key: string, value?: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    urlSearch || status || customerId || categorySlug || dateFrom || dateTo,
  );

  const { data, isLoading, isError, error, refetch } = useAdminOrdersQuery({
    search: urlSearch || undefined,
    status,
    customerId,
    categorySlug,
    dateFrom,
    dateTo,
    sortBy,
    sortOrder,
    page,
    limit,
  });

  const { data: categoriesData } = useCatalogCategoriesQuery();
  const updateStatusMutation = useUpdateOrderStatusMutation();
  const confirmPaymentMutation = useConfirmTestPaymentMutation();

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ orderId, status: nextStatus });
      toast.success(`Order updated to "${getOrderWorkflowMeta(nextStatus).label}"`, {
        description: `Workflow status synced for order ${orderId}.`,
      });
      setStatusOrder(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleConfirmTestPayment = async (orderId: string) => {
    try {
      await confirmPaymentMutation.mutateAsync(orderId);
      toast.success('Test payment confirmed', {
        description: 'Payment captured via idempotent webhook. Order is ready for production.',
      });
      setPaymentOrder(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to confirm test payment.');
    }
  };

  const selectedDateRange: DateRange = {
    from: parseDateParam(dateFrom),
    to: parseDateParam(dateTo),
  };

  const handleDateRangeChange = (range: DateRange) => {
    const next = new URLSearchParams(searchParams);
    const nextFrom = formatDateParam(range.from);
    const nextTo = formatDateParam(range.to);
    if (nextFrom) {
      next.set('dateFrom', nextFrom);
    } else {
      next.delete('dateFrom');
    }
    if (nextTo) {
      next.set('dateTo', nextTo);
    } else {
      next.delete('dateTo');
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const selectedStatusLabel = status ? getOrderWorkflowMeta(status).label : 'All statuses';
  const selectedCategoryLabel = categorySlug
    ? (categoriesData?.items.find((cat) => cat.slug === categorySlug)?.name ?? categorySlug)
    : 'All categories';
  const selectedSortLabel = `Sort: ${SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label ?? 'Created date'}`;

  const columns: DataTableColumn<AdminOrderSummaryDTO>[] = [
    {
      key: 'order',
      header: 'Order',
      cell: (ord) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">{ord.orderNumber}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(ord.createdAt).toLocaleDateString()}
          </p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cell: (ord) => {
        const displayName = ord.customerName ?? ord.shippingAddress.fullName;
        return (
          <div className="space-y-0.5">
            <Link
              to={`/dashboard/customers/${ord.userId}`}
              onClick={(e) => e.stopPropagation()}
              className="text-sm font-medium text-primary hover:underline"
            >
              {displayName}
            </Link>
            <p className="text-xs text-muted-foreground">
              {ord.shippingAddress.city}, {ord.shippingAddress.state}
            </p>
          </div>
        );
      },
    },
    {
      key: 'product',
      header: 'Product',
      cell: (ord) => (
        <div className="min-w-0 max-w-[220px] space-y-0.5">
          <p className="truncate text-sm font-medium text-foreground" title={ord.productName}>
            {ord.productName}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {ord.categorySlug} · {ord.quantity.toLocaleString()} pcs
          </p>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total & Payment',
      cell: (ord) => (
        <div className="space-y-0.5 tabular-nums">
          <p className="text-sm font-medium text-foreground">
            {formatMoney(ord.breakdown.total, ord.breakdown.currency)}
          </p>
          <p className="text-xs text-muted-foreground">{ord.paymentProvider}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (ord) => {
        const workflow = getOrderWorkflowMeta(ord.status);
        return (
          <div className="inline-flex items-center gap-1.5">
            <Badge variant="outline" className={workflow.badgeClass}>
              {workflow.label}
            </Badge>
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center text-muted-foreground/70 hover:text-foreground transition-colors"
                    aria-label={workflow.readiness}
                  />
                }
              >
                <Info className="size-3.5" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>{workflow.readiness}</TooltipContent>
            </Tooltip>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-12 text-right',
      cellClassName: 'text-right',
      cell: (ord) => {
        const canConfirmTestPayment =
          ord.paymentProvider === 'test_webhook' && ord.status === 'awaiting_payment';
        return (
          <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Actions for ${ord.orderNumber}`}
                  />
                }
              >
                <MoreHorizontal className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setDetailOrder(ord)}>
                  <Eye className="size-4" />
                  <span>Inspect order details</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setProductionOrder(ord)}>
                  <FileCog className="size-4" />
                  <span>Production files &amp; generator</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusOrder(ord)}>
                  <SlidersHorizontal className="size-4" />
                  <span>Update fulfillment status</span>
                </DropdownMenuItem>
                {canConfirmTestPayment && (
                  <DropdownMenuItem onClick={() => setPaymentOrder(ord)}>
                    <CheckCircle2 className="size-4" />
                    <span>Confirm test payment</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate(`/dashboard/customers/${ord.userId}`)}>
                  <User className="size-4" />
                  <span>View customer profile</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

  return (
    <TooltipProvider>
      <Section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Heading title="Orders" badge={data?.total} />
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="About orders and production queue"
                  />
                }
              >
                <Info className="size-4" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent side="right">
                Search, filter, and manage customer orders across payment and production stages.
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button type="button" variant="ghost" size="sm" onClick={clearAllFilters}>
                Clear filters
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>

        <Card size="sm">
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Search by order #, customer, product, or artwork
            </p>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Input
                type="search"
                placeholder="Search orders..."
                aria-label="Search orders"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />

              <Select
                value={status ?? 'all'}
                onValueChange={(val) =>
                  updateParam('status', !val || val === 'all' ? undefined : val)
                }
              >
                <SelectTrigger className="w-full" aria-label="Filter by order status">
                  <SelectValue>{selectedStatusLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {FULFILLMENT_STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {getOrderWorkflowMeta(st).label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={categorySlug ?? 'all'}
                onValueChange={(val) =>
                  updateParam('categorySlug', !val || val === 'all' ? undefined : val)
                }
              >
                <SelectTrigger className="w-full" aria-label="Filter by product category">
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

              <div className="flex items-center gap-2">
                <Select
                  value={sortBy}
                  onValueChange={(val) => {
                    if (val) updateParam('sortBy', val);
                  }}
                >
                  <SelectTrigger className="w-full flex-1" aria-label="Sort orders by">
                    <SelectValue>{selectedSortLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        Sort: {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 shrink-0 px-3"
                  onClick={() => updateParam('sortOrder', sortOrder === 'desc' ? 'asc' : 'desc')}
                >
                  <ArrowDownUp className="size-3.5" aria-hidden="true" />
                  {sortOrder === 'desc' ? 'Newest' : 'Oldest'}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 gap-2 font-normal"
                    >
                      <CalendarIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      <span>
                        {selectedDateRange.from && selectedDateRange.to
                          ? `${formatDisplayDate(selectedDateRange.from)} – ${formatDisplayDate(selectedDateRange.to)}`
                          : selectedDateRange.from
                            ? `From ${formatDisplayDate(selectedDateRange.from)}`
                            : 'Filter by date range'}
                      </span>
                    </Button>
                  }
                />
                <PopoverContent align="start" className="w-auto p-3">
                  <Calendar
                    mode="range"
                    value={selectedDateRange}
                    onChange={handleDateRangeChange}
                  />
                  {(dateFrom || dateTo) && (
                    <div className="flex justify-end pt-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDateRangeChange({ from: null, to: null })}
                      >
                        Clear dates
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>

              {customerId && (
                <Badge
                  variant="outline"
                  className="gap-1.5 border-primary/25 bg-primary/10 text-primary"
                >
                  <span>Filtered to customer</span>
                  <Link to={`/dashboard/customers/${customerId}`} className="underline">
                    View profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => updateParam('customerId', undefined)}
                    className="ml-0.5 rounded-full hover:text-primary/70"
                    aria-label="Clear customer filter"
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {isError ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error instanceof Error ? error.message : 'Failed to load orders.'}</span>
              <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            <DataTable
              columns={columns}
              data={data?.items ?? []}
              getRowKey={(ord) => ord.id}
              isLoading={isLoading}
              onRowClick={(ord) => setDetailOrder(ord)}
              emptyState={
                <Empty className="border-0 py-6">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Inbox />
                    </EmptyMedia>
                    <EmptyTitle>
                      {hasActiveFilters ? 'No matching orders' : 'No customer orders yet'}
                    </EmptyTitle>
                    <EmptyDescription>
                      {hasActiveFilters
                        ? 'No orders match the current search or filter criteria.'
                        : 'Orders will appear here once customers complete checkout.'}
                    </EmptyDescription>
                  </EmptyHeader>
                  {hasActiveFilters && (
                    <EmptyContent>
                      <Button type="button" variant="outline" size="sm" onClick={clearAllFilters}>
                        Clear filters
                      </Button>
                    </EmptyContent>
                  )}
                </Empty>
              }
            />

            {data && data.items.length > 0 && (
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  Page {data.page} of {totalPages} ({data.total}{' '}
                  {data.total === 1 ? 'order' : 'orders'})
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(Math.max(1, page - 1)))}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => updateParam('page', String(Math.min(totalPages, page + 1)))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        <OrderDetailDialog
          order={detailOrder}
          open={Boolean(detailOrder)}
          onOpenChange={(open) => {
            if (!open) setDetailOrder(null);
          }}
          onUpdateStatus={(ord) => setStatusOrder(ord)}
          onConfirmTestPayment={(ord) => setPaymentOrder(ord)}
          onOpenProduction={(ord) => setProductionOrder(ord)}
        />

        <ProductionWorkspaceDialog
          order={productionOrder}
          open={Boolean(productionOrder)}
          onOpenChange={(open) => {
            if (!open) setProductionOrder(null);
          }}
        />

        <UpdateOrderStatusDialog
          order={statusOrder}
          open={Boolean(statusOrder)}
          onOpenChange={(open) => {
            if (!open) setStatusOrder(null);
          }}
          onConfirm={handleStatusChange}
          isSubmitting={updateStatusMutation.isPending}
        />

        <ConfirmTestPaymentDialog
          order={paymentOrder}
          open={Boolean(paymentOrder)}
          onOpenChange={(open) => {
            if (!open) setPaymentOrder(null);
          }}
          onConfirm={handleConfirmTestPayment}
          isSubmitting={confirmPaymentMutation.isPending}
        />
      </Section>
    </TooltipProvider>
  );
}

export default AdminOrdersList;
