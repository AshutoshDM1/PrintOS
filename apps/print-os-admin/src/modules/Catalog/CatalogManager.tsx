import { useState } from 'react';
import { useNavigate } from 'react-router';
import type {
  CatalogCategoryDTO,
  CatalogProductSummaryDTO,
  CategoryStatus,
  ProductStatus,
  UpsertCategoryInput,
} from '@print-os/api-contract';
import {
  AlertCircle,
  History,
  Inbox,
  Info,
  MoreHorizontal,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DataTable, type DataTableColumn, Heading, PageLoader, Section } from '@/shared';
import { CategoryFormDialog } from './dialogs/CategoryFormDialog';
import { CreateProductDialog } from './dialogs/CreateProductDialog';
import {
  useAdminCatalogOverviewQuery,
  usePublishCatalogChangesMutation,
  useUpsertCategoryMutation,
  useUpsertProductMutation,
} from './hooks/useAdminCatalog';

function getStatusBadge(status: CategoryStatus | ProductStatus) {
  switch (status) {
    case 'active':
      return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'coming_soon':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300';
    case 'archived':
      return 'border-destructive/30 bg-destructive/10 text-destructive';
  }
}

function formatStatusLabel(status: CategoryStatus | ProductStatus) {
  if (status === 'coming_soon') return 'Coming soon';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function CatalogManager() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useAdminCatalogOverviewQuery();
  const upsertCategoryMutation = useUpsertCategoryMutation();
  const upsertProductMutation = useUpsertProductMutation();
  const publishMutation = usePublishCatalogChangesMutation();

  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CatalogCategoryDTO | null>(null);
  const [productDialogOpen, setProductDialogOpen] = useState(false);

  const openCategoryDialog = (cat?: CatalogCategoryDTO) => {
    setEditingCategory(cat ?? null);
    setCategoryDialogOpen(true);
  };

  const handleSaveCategory = async (input: UpsertCategoryInput) => {
    try {
      await upsertCategoryMutation.mutateAsync(input);
      toast.success(input.id ? 'Category updated.' : 'Category created.');
      setCategoryDialogOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save category.');
    }
  };

  const handleCreateProduct = async (values: {
    categoryId: string;
    name: string;
    slug: string;
    tagline: string;
  }) => {
    try {
      const created = await upsertProductMutation.mutateAsync({
        categoryId: values.categoryId,
        slug: values.slug,
        name: values.name,
        tagline: values.tagline,
        description: `${values.name} — configured in PrintOS CRM.`,
        status: 'coming_soon',
        isSampleData: true,
        minQuantity: 25,
        maxQuantity: 5000,
        constraintsNote: 'Configure options, pricing rule, and template bounds before activating.',
        optionGroups: [
          {
            key: 'size',
            label: 'Size',
            required: true,
            sortOrder: 0,
            values: [{ value: 'standard', label: 'Standard', isDefault: true, sortOrder: 0 }],
          },
        ],
      });
      toast.success('Draft product created. Configure pricing & template next.');
      setProductDialogOpen(false);
      navigate(`/dashboard/catalog/products/${created.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create product.');
    }
  };

  const handlePublishCatalog = async () => {
    try {
      const res = await publishMutation.mutateAsync({
        note: 'Published catalog & pricing updates from PrintOS CRM',
      });
      toast.success(
        res.revalidated
          ? 'Catalog published and storefront cache revalidated.'
          : 'Catalog publish recorded in audit log.',
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to publish catalog.');
    }
  };

  const filteredProducts = (data?.products ?? []).filter((p) => {
    if (categoryFilter && p.categoryId !== categoryFilter) return false;
    if (statusFilter && p.status !== statusFilter) return false;
    return true;
  });

  const selectedCategoryFilterLabel = categoryFilter
    ? (data?.categories.find((c) => c.id === categoryFilter)?.name ?? 'Selected category')
    : 'All categories';

  const selectedStatusFilterLabel = statusFilter
    ? formatStatusLabel(statusFilter as ProductStatus)
    : 'All statuses';

  const productColumns: DataTableColumn<CatalogProductSummaryDTO>[] = [
    {
      key: 'product',
      header: 'Product',
      cell: (prod) => (
        <div className="min-w-0 max-w-[240px] space-y-0.5">
          <p className="truncate font-medium text-foreground" title={prod.name}>
            {prod.name}
          </p>
          <p className="truncate text-xs text-muted-foreground" title={prod.tagline}>
            {prod.tagline}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category & Slug',
      cell: (prod) => (
        <div className="min-w-0 max-w-[200px] space-y-0.5 text-xs">
          <p className="truncate font-medium text-foreground" title={prod.categorySlug}>
            {prod.categorySlug}
          </p>
          <p className="truncate text-muted-foreground" title={prod.slug}>
            {prod.slug}
          </p>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty Range',
      cell: (prod) => (
        <span className="text-sm text-muted-foreground tabular-nums">
          {prod.minQuantity.toLocaleString()}–{prod.maxQuantity.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (prod) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className={getStatusBadge(prod.status)}>
            {formatStatusLabel(prod.status)}
          </Badge>
          {prod.isSampleData && (
            <Tooltip>
              <TooltipTrigger
                render={<span onClick={(e) => e.stopPropagation()} className="inline-flex" />}
              >
                <Badge variant="secondary">Sample</Badge>
              </TooltipTrigger>
              <TooltipContent>Seeded sample catalog item</TooltipContent>
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-12 text-right',
      cellClassName: 'text-right',
      cell: (prod) => (
        <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${prod.name}`}
                />
              }
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate(`/dashboard/catalog/products/${prod.id}`)}>
                <SlidersHorizontal className="size-4" />
                <span>Configure options &amp; pricing</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <Section>
        <PageLoader label="Loading catalog..." />
      </Section>
    );
  }

  if (isError || !data) {
    return (
      <Section>
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error instanceof Error ? error.message : 'Failed to load catalog.'}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </Section>
    );
  }

  return (
    <TooltipProvider>
      <Section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Heading title="Catalog" badge={data.products.length} />
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="About catalog and pricing"
                  />
                }
              >
                <Info className="size-4" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent side="right">
                Manage storefront divisions, products, option groups, pricing rules, and print
                templates.
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => openCategoryDialog()}>
              <Plus className="size-3.5" aria-hidden="true" />
              New Category
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setProductDialogOpen(true)}
            >
              <Plus className="size-3.5" aria-hidden="true" />
              New Product
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={publishMutation.isPending}
              onClick={handlePublishCatalog}
            >
              {publishMutation.isPending ? 'Publishing...' : 'Publish & Revalidate'}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-medium text-foreground">Print Divisions (Categories)</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.categories.map((cat) => (
              <Card key={cat.id} size="sm" className="justify-between">
                <CardHeader className="flex flex-row items-start justify-between gap-2">
                  <div className="space-y-1">
                    <CardTitle>{cat.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{cat.tagline}</p>
                  </div>
                  <Badge variant="outline" className={getStatusBadge(cat.status)}>
                    {formatStatusLabel(cat.status)}
                  </Badge>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {cat.slug} · Order {cat.sortOrder}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openCategoryDialog(cat)}
                  >
                    Edit
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-medium text-foreground">
              Products ({filteredProducts.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={categoryFilter || 'all'}
                onValueChange={(val) => setCategoryFilter(!val || val === 'all' ? '' : val)}
              >
                <SelectTrigger
                  size="sm"
                  className="h-9 min-w-44"
                  aria-label="Filter products by category"
                >
                  <SelectValue>{selectedCategoryFilterLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {data.categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={statusFilter || 'all'}
                onValueChange={(val) => setStatusFilter(!val || val === 'all' ? '' : val)}
              >
                <SelectTrigger
                  size="sm"
                  className="h-9 min-w-36"
                  aria-label="Filter products by status"
                >
                  <SelectValue>{selectedStatusFilterLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="coming_soon">Coming soon</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DataTable
            columns={productColumns}
            data={filteredProducts}
            getRowKey={(prod) => prod.id}
            onRowClick={(prod) => navigate(`/dashboard/catalog/products/${prod.id}`)}
            emptyState={
              <Empty className="border-0 py-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Inbox />
                  </EmptyMedia>
                  <EmptyTitle>No matching products</EmptyTitle>
                  <EmptyDescription>
                    No products match the selected category or status filter.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            }
          />
        </div>

        <Card size="sm">
          <CardHeader>
            <CardTitle>Recent Catalog Audit Trail</CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentAuditLogs.length === 0 ? (
              <Empty className="border-0 py-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <History />
                  </EmptyMedia>
                  <EmptyTitle>No catalog changes recorded</EmptyTitle>
                  <EmptyDescription>
                    Updates to categories, products, pricing rules, and templates appear here.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="space-y-2">
                {data.recentAuditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col gap-1 rounded-xl border border-border/70 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-0.5">
                      <p className="font-medium text-foreground">{log.summary}</p>
                      <p className="text-muted-foreground">
                        {log.actorName} ({log.actorEmail}) · {log.entityType} · {log.action}
                      </p>
                    </div>
                    <span className="shrink-0 text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <CategoryFormDialog
          category={editingCategory}
          defaultSortOrder={data.categories.length + 1}
          open={categoryDialogOpen}
          onOpenChange={setCategoryDialogOpen}
          onSubmit={handleSaveCategory}
          isSubmitting={upsertCategoryMutation.isPending}
        />

        <CreateProductDialog
          categories={data.categories}
          open={productDialogOpen}
          onOpenChange={setProductDialogOpen}
          onSubmit={handleCreateProduct}
          isSubmitting={upsertProductMutation.isPending}
        />
      </Section>
    </TooltipProvider>
  );
}

export default CatalogManager;
