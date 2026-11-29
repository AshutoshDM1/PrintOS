import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import type { OrderStatus } from '@print-os/api-contract';
import { AlertCircle, Archive, Calendar as CalendarIcon, RefreshCw } from 'lucide-react';
import { Calendar, type DateRange } from '@/components/easy-ui/calendar';
import { DonutChart } from '@/components/easy-ui/donut-chart';
import { InteractiveAreaChart } from '@/components/easy-ui/interactive-area-chart';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChartCard } from '@/lib/chart-primitives';
import { orpc } from '@/lib/orpc';
import { formatMoney, getOrderWorkflowMeta } from '@/modules/Orders/workflow-state';
import { DataTable, type DataTableColumn, Heading, PageLoader, PageMeta, Section } from '@/shared';

const CATEGORY_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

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

interface StatusAgeingRow {
  status: OrderStatus;
  count: number;
  oldestOrderAt: string | null;
}

export function Overview() {
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });

  const dateFrom = formatDateParam(dateRange.from);
  const dateTo = formatDateParam(dateRange.to);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-reports', 'overview', { dateFrom, dateTo }],
    queryFn: () => orpc.adminReports.getOverview({ dateFrom, dateTo }),
  });

  const statusColumns: DataTableColumn<StatusAgeingRow>[] = [
    {
      key: 'status',
      header: 'Status',
      cell: (row) => {
        const meta = getOrderWorkflowMeta(row.status);
        return (
          <Badge variant="outline" className={meta.badgeClass}>
            {meta.label}
          </Badge>
        );
      },
    },
    {
      key: 'count',
      header: 'Orders',
      cell: (row) => <span className="font-medium text-foreground tabular-nums">{row.count}</span>,
    },
    {
      key: 'oldest',
      header: 'Oldest Order in Stage',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {row.oldestOrderAt ? new Date(row.oldestOrderAt).toLocaleString() : '—'}
        </span>
      ),
    },
  ];

  const areaPoints =
    data?.dailySeries.map((d) => ({
      date: new Date(`${d.date}T00:00:00Z`).getTime(),
      value: d.revenue,
    })) ?? [];

  const areaChartData = {
    '7D': areaPoints.slice(-7),
    '30D': areaPoints.slice(-30),
    '1Y': areaPoints,
  };

  const donutData =
    data?.byCategory.map((c, idx) => ({
      label: c.categorySlug,
      value: c.orderCount,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] ?? '#3b82f6',
    })) ?? [];

  return (
    <Section className="max-w-full">
      <PageMeta
        title="Overview"
        description="Live PrintOS order revenue, product-family throughput, and status ageing metrics."
        noIndex
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Heading
          title="PrintOS Operations Overview"
          description={
            data
              ? `Persisted PrintOS metrics (${data.currency}) · ${
                  dateRange.from && dateRange.to
                    ? `${formatDisplayDate(dateRange.from)} – ${formatDisplayDate(dateRange.to)}`
                    : 'All-time'
                }`
              : 'Live order, revenue, throughput, and status ageing metrics.'
          }
        />

        <div className="flex flex-wrap items-center gap-2">
          <Popover>
            <PopoverTrigger
              render={
                <Button type="button" variant="outline" size="sm" className="gap-2 font-normal">
                  <CalendarIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>
                    {dateRange.from && dateRange.to
                      ? `${formatDisplayDate(dateRange.from)} – ${formatDisplayDate(dateRange.to)}`
                      : dateRange.from
                        ? `From ${formatDisplayDate(dateRange.from)}`
                        : 'Filter date range'}
                  </span>
                </Button>
              }
            />
            <PopoverContent align="end" className="w-auto p-3">
              <Calendar mode="range" value={dateRange} onChange={setDateRange} />
              {(dateRange.from || dateRange.to) && (
                <div className="flex justify-end pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDateRange({ from: null, to: null })}
                  >
                    Clear dates
                  </Button>
                </div>
              )}
            </PopoverContent>
          </Popover>

          <Link
            to="/dashboard/archive"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <Archive className="size-3.5" aria-hidden="true" />
            Completed Archive
          </Link>

          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {isLoading ? (
        <PageLoader label="Loading live PrintOS metrics..." />
      ) : isError || !data ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{error instanceof Error ? error.message : 'Failed to load metrics.'}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card size="sm">
              <CardHeader>
                <CardTitle className="text-xs text-muted-foreground">Total Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-medium text-foreground tabular-nums">
                  {formatMoney(data.totals.totalRevenue, data.currency)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Avg order: {formatMoney(data.totals.averageOrderValue, data.currency)}
                </p>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardTitle className="text-xs text-muted-foreground">Total Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-medium text-foreground tabular-nums">
                  {data.totals.totalOrders}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {data.totals.paidOrders} paid / fulfilled
                </p>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardTitle className="text-xs text-muted-foreground">In Production</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-medium text-foreground tabular-nums">
                  {data.totals.inProductionOrders}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Active press &amp; finishing</p>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardTitle className="text-xs text-muted-foreground">Completed Jobs</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-medium text-foreground tabular-nums">
                  {data.totals.completedOrders}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {data.totals.cancelledOrders} cancelled
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <ChartCard
              title="Paid Order Revenue"
              description={`Daily persisted revenue (${data.currency})`}
              className="border border-border/70 lg:col-span-7 xl:col-span-8"
            >
              {areaPoints.length > 0 ? (
                <InteractiveAreaChart
                  data={areaChartData}
                  defaultRange="30D"
                  title="Revenue"
                  height={260}
                  chartClassName="text-primary"
                />
              ) : (
                <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                  No paid orders in the selected date range.
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Product-Family Throughput"
              description="Orders by print division"
              className="flex flex-col justify-between border border-border/70 lg:col-span-5 xl:col-span-4"
            >
              {donutData.length > 0 ? (
                <DonutChart
                  data={donutData}
                  size={210}
                  thickness={15}
                  centerLabel="Orders"
                  ariaLabel="Orders by print division"
                  className="my-auto"
                />
              ) : (
                <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                  No orders in the selected date range.
                </div>
              )}
            </ChartCard>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-medium text-foreground">Status Ageing</h2>
            <DataTable
              columns={statusColumns}
              data={data.byStatus}
              getRowKey={(row) => row.status}
              emptyState={
                <p className="text-sm text-muted-foreground">No orders found in this range.</p>
              }
            />
          </div>
        </div>
      )}
    </Section>
  );
}
