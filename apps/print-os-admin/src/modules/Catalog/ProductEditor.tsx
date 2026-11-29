import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router';
import type {
  AdminProductEditorDetailDTO,
  PricingAdjustmentType,
  PricingOptionAdjustmentDTO,
  PricingQuantityBreakDTO,
  ProductStatus,
  TemplatePlaceholderRuleDTO,
} from '@print-os/api-contract';
import { AlertCircle, History, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/modules/Orders/workflow-state';
import { Heading, PageLoader, Section } from '@/shared';
import {
  useAdminCatalogOverviewQuery,
  useAdminProductDetailQuery,
  usePreviewQuoteMutation,
  usePublishCatalogChangesMutation,
  useUpsertPricingRuleMutation,
  useUpsertProductMutation,
  useUpsertTemplateMutation,
} from './hooks/useAdminCatalog';

type OptionGroupDraft = AdminProductEditorDetailDTO['product']['optionGroups'][number];

const DEFAULT_BREAKS: PricingQuantityBreakDTO[] = [
  { minQuantity: 100, discountPercent: 10, label: '10% volume discount (100+ pcs)' },
  { minQuantity: 250, discountPercent: 18, label: '18% volume discount (250+ pcs)' },
  { minQuantity: 500, discountPercent: 25, label: '25% volume discount (500+ pcs)' },
  { minQuantity: 1000, discountPercent: 32, label: '32% volume discount (1,000+ pcs)' },
];

function formatProductStatusLabel(status: ProductStatus): string {
  switch (status) {
    case 'active':
      return 'Active';
    case 'coming_soon':
      return 'Coming soon';
    case 'archived':
      return 'Archived';
  }
}

export function ProductEditor() {
  const { productId = '' } = useParams<{ productId: string }>();
  const { data: overview } = useAdminCatalogOverviewQuery();
  const { data, isLoading, isError, error } = useAdminProductDetailQuery(productId);

  if (isLoading) {
    return (
      <Section>
        <PageLoader label="Loading product editor..." />
      </Section>
    );
  }

  if (isError || !data) {
    return (
      <Section>
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>
            {error instanceof Error ? error.message : 'Product not found.'}
          </AlertDescription>
        </Alert>
      </Section>
    );
  }

  return (
    <ProductEditorInner
      key={`${data.product.id}-${data.pricingRule?.version ?? 0}-${data.template?.updatedAt ?? ''}`}
      detail={data}
      categories={overview?.categories ?? [data.category]}
    />
  );
}

function ProductEditorInner({
  detail,
  categories,
}: {
  detail: AdminProductEditorDetailDTO;
  categories: AdminProductEditorDetailDTO['category'][];
}) {
  const upsertProductMutation = useUpsertProductMutation();
  const upsertPricingMutation = useUpsertPricingRuleMutation();
  const upsertTemplateMutation = useUpsertTemplateMutation();
  const previewMutation = usePreviewQuoteMutation();
  const publishMutation = usePublishCatalogChangesMutation();

  // Product state
  const [categoryId, setCategoryId] = useState(detail.product.categoryId);
  const [name, setName] = useState(detail.product.name);
  const [slug, setSlug] = useState(detail.product.slug);
  const [tagline, setTagline] = useState(detail.product.tagline);
  const [description, setDescription] = useState(detail.product.description);
  const [status, setStatus] = useState<ProductStatus>(detail.product.status);
  const [isSampleData, setIsSampleData] = useState(detail.product.isSampleData);
  const [minQuantity, setMinQuantity] = useState(detail.product.minQuantity);
  const [maxQuantity, setMaxQuantity] = useState(detail.product.maxQuantity);
  const [constraintsNote, setConstraintsNote] = useState(detail.product.constraintsNote ?? '');
  const [optionGroups, setOptionGroups] = useState<OptionGroupDraft[]>(detail.product.optionGroups);

  // Pricing state
  const [currency, setCurrency] = useState(detail.pricingRule?.currency ?? 'INR');
  const [taxRate, setTaxRate] = useState(detail.pricingRule?.taxRate ?? 0.18);
  const [baseUnitPrice, setBaseUnitPrice] = useState(detail.pricingRule?.baseUnitPrice ?? 20);
  const [isSamplePricing, setIsSamplePricing] = useState(
    detail.pricingRule?.isSamplePricing ?? detail.product.isSampleData,
  );
  const [optionAdjustments, setOptionAdjustments] = useState<PricingOptionAdjustmentDTO[]>(
    detail.pricingRule?.optionAdjustments ?? [],
  );
  const [quantityBreaks, setQuantityBreaks] = useState<PricingQuantityBreakDTO[]>(
    detail.pricingRule?.quantityBreaks ?? DEFAULT_BREAKS,
  );

  // Template state
  const [productFamily, setProductFamily] = useState(
    detail.template?.productFamily ?? detail.category.slug,
  );
  const [printAreaWidthMm, setPrintAreaWidthMm] = useState(
    detail.template?.printAreaWidthMm ?? 100,
  );
  const [printAreaHeightMm, setPrintAreaHeightMm] = useState(
    detail.template?.printAreaHeightMm ?? 100,
  );
  const [bleedMm, setBleedMm] = useState(detail.template?.bleedMm ?? 3);
  const [safeMarginMm, setSafeMarginMm] = useState(detail.template?.safeMarginMm ?? 3);
  const [minDpi, setMinDpi] = useState(detail.template?.minDpi ?? 300);
  const [colorProfile, setColorProfile] = useState(
    detail.template?.colorProfile ?? 'CMYK_ISO_COATED_V2',
  );
  const [supportedFontsText, setSupportedFontsText] = useState(
    (detail.template?.supportedFonts ?? ['Helvetica', 'Helvetica-Bold']).join(', '),
  );
  const [outputNamingPattern, setOutputNamingPattern] = useState(
    detail.template?.outputNamingPattern ?? '{orderNumber}_{productSlug}_v{proofVersion}',
  );
  const [allowVariableData, setAllowVariableData] = useState(
    detail.template?.allowVariableData ?? false,
  );
  const [editorNotes, setEditorNotes] = useState(detail.template?.editorNotes ?? '');
  const [placeholders, setPlaceholders] = useState<TemplatePlaceholderRuleDTO[]>(
    detail.template?.placeholders ?? [],
  );

  // Preview state
  const [previewQty, setPreviewQty] = useState(detail.product.minQuantity);
  const [previewOptions, setPreviewOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const g of detail.product.optionGroups) {
      const def = g.values.find((v) => v.isDefault) ?? g.values[0];
      if (def) initial[g.key] = def.value;
    }
    return initial;
  });

  const selectedCategoryName =
    categories.find((c) => c.id === categoryId)?.name ?? detail.category.name;

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await upsertProductMutation.mutateAsync({
        id: detail.product.id,
        categoryId,
        slug: slug.trim(),
        name: name.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        status,
        isSampleData,
        minQuantity: Number(minQuantity),
        maxQuantity: Number(maxQuantity),
        constraintsNote: constraintsNote.trim() || null,
        optionGroups,
      });
      toast.success('Product & options saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save product.');
    }
  };

  const handleSavePricing = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await upsertPricingMutation.mutateAsync({
        productId: detail.product.id,
        currency: currency.trim().toUpperCase(),
        taxRate: Number(taxRate),
        baseUnitPrice: Number(baseUnitPrice),
        optionAdjustments,
        quantityBreaks,
        isSamplePricing,
      });
      toast.success('Pricing rule validated and saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save pricing rule.');
    }
  };

  const handleSaveTemplate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await upsertTemplateMutation.mutateAsync({
        productId: detail.product.id,
        productFamily: productFamily.trim(),
        printAreaWidthMm: Number(printAreaWidthMm),
        printAreaHeightMm: Number(printAreaHeightMm),
        bleedMm: Number(bleedMm),
        safeMarginMm: Number(safeMarginMm),
        minDpi: Number(minDpi),
        colorProfile: colorProfile.trim() || 'CMYK_ISO_COATED_V2',
        supportedFonts: supportedFontsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        outputNamingPattern:
          outputNamingPattern.trim() || '{orderNumber}_{productSlug}_v{proofVersion}',
        allowVariableData,
        placeholders,
        editorNotes: editorNotes.trim() || null,
      });
      toast.success('Template & editor constraints saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save template.');
    }
  };

  const handlePreviewQuote = async () => {
    try {
      await previewMutation.mutateAsync({
        productId: detail.product.id,
        quantity: Number(previewQty),
        selectedOptions: previewOptions,
        draftPricingRule: {
          currency: currency.trim().toUpperCase(),
          taxRate: Number(taxRate),
          baseUnitPrice: Number(baseUnitPrice),
          optionAdjustments,
          quantityBreaks,
          isSamplePricing,
        },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Quote preview failed.');
    }
  };

  const handlePublish = async () => {
    try {
      const res = await publishMutation.mutateAsync({
        productId: detail.product.id,
        note: `Published updates for "${name}"`,
      });
      toast.success(
        res.revalidated
          ? 'Published and revalidated storefront catalog.'
          : 'Publish event recorded in audit log.',
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to publish.');
    }
  };

  return (
    <Section className="max-w-4xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Heading
          title={detail.product.name}
          description={`${detail.category.name} · ${detail.product.slug}${
            detail.pricingRule
              ? ` · Pricing v${detail.pricingRule.version}`
              : ' · Legacy/default pricing'
          }`}
          badge={
            <div className="flex items-center gap-1.5">
              <Badge variant="outline">{formatProductStatusLabel(detail.product.status)}</Badge>
              {detail.product.isSampleData && <Badge variant="secondary">Sample data</Badge>}
            </div>
          }
        />
        <Button
          type="button"
          size="sm"
          disabled={publishMutation.isPending}
          onClick={handlePublish}
        >
          {publishMutation.isPending ? 'Publishing...' : 'Publish & Revalidate'}
        </Button>
      </div>

      <Tabs defaultValue="product" className="space-y-4">
        <TabsList className="h-10 p-1">
          <TabsTrigger value="product" className="px-3">
            Product &amp; Options
          </TabsTrigger>
          <TabsTrigger value="pricing" className="px-3">
            Pricing Rules
          </TabsTrigger>
          <TabsTrigger value="template" className="px-3">
            Template &amp; Bounds
          </TabsTrigger>
          <TabsTrigger value="preview" className="px-3">
            Preview &amp; Audit
          </TabsTrigger>
        </TabsList>

        <TabsContent value="product">
          <form onSubmit={handleSaveProduct} className="space-y-6">
            <Card size="sm">
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-name" className="text-xs text-muted-foreground">
                      Product name
                    </Label>
                    <Input
                      id="prod-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-slug" className="text-xs text-muted-foreground">
                      Product slug
                    </Label>
                    <Input
                      id="prod-slug"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Category</Label>
                    <Select
                      value={categoryId}
                      onValueChange={(val) => {
                        if (val) setCategoryId(val);
                      }}
                    >
                      <SelectTrigger className="w-full" aria-label="Category">
                        <SelectValue>{selectedCategoryName}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-tagline" className="text-xs text-muted-foreground">
                      Tagline
                    </Label>
                    <Input
                      id="prod-tagline"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Status</Label>
                    <Select
                      value={status}
                      onValueChange={(val) => {
                        if (val) setStatus(val as ProductStatus);
                      }}
                    >
                      <SelectTrigger className="w-full" aria-label="Product status">
                        <SelectValue>{formatProductStatusLabel(status)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="coming_soon">Coming soon</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2 pt-5">
                    <Checkbox
                      id="prod-sample-data"
                      checked={isSampleData}
                      onCheckedChange={(checked) => setIsSampleData(Boolean(checked))}
                    />
                    <Label htmlFor="prod-sample-data" className="text-sm font-normal">
                      Mark as sample data
                    </Label>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-min-qty" className="text-xs text-muted-foreground">
                      Min quantity
                    </Label>
                    <Input
                      id="prod-min-qty"
                      type="number"
                      min={1}
                      value={minQuantity}
                      onChange={(e) => setMinQuantity(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-max-qty" className="text-xs text-muted-foreground">
                      Max quantity
                    </Label>
                    <Input
                      id="prod-max-qty"
                      type="number"
                      min={1}
                      value={maxQuantity}
                      onChange={(e) => setMaxQuantity(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-constraints" className="text-xs text-muted-foreground">
                      Constraints note
                    </Label>
                    <Input
                      id="prod-constraints"
                      value={constraintsNote}
                      onChange={(e) => setConstraintsNote(e.target.value)}
                      placeholder="Optional constraints note"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prod-description" className="text-xs text-muted-foreground">
                    Description
                  </Label>
                  <Textarea
                    id="prod-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle>Option Groups &amp; Values</CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setOptionGroups((prev) => [
                      ...prev,
                      {
                        id: `grp_new_${prev.length + 1}`,
                        key: `option_${prev.length + 1}`,
                        label: `Option ${prev.length + 1}`,
                        description: null,
                        required: true,
                        sortOrder: prev.length,
                        values: [
                          {
                            id: `opt_new_${prev.length + 1}_1`,
                            value: 'default',
                            label: 'Default',
                            isDefault: true,
                            sortOrder: 0,
                          },
                        ],
                      },
                    ])
                  }
                >
                  <Plus className="size-3.5" />
                  Add Option Group
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {optionGroups.map((group, gIdx) => (
                  <div
                    key={`${group.id}-${gIdx}`}
                    className="space-y-3 rounded-2xl border border-border p-4"
                  >
                    <div className="grid items-center gap-2 sm:grid-cols-4">
                      <Input
                        value={group.key}
                        placeholder="key (e.g. size)"
                        onChange={(e) =>
                          setOptionGroups((prev) =>
                            prev.map((g, i) => (i === gIdx ? { ...g, key: e.target.value } : g)),
                          )
                        }
                      />
                      <Input
                        value={group.label}
                        placeholder="Label (e.g. Size)"
                        onChange={(e) =>
                          setOptionGroups((prev) =>
                            prev.map((g, i) => (i === gIdx ? { ...g, label: e.target.value } : g)),
                          )
                        }
                      />
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`grp-req-${gIdx}`}
                          checked={group.required}
                          onCheckedChange={(checked) =>
                            setOptionGroups((prev) =>
                              prev.map((g, i) =>
                                i === gIdx ? { ...g, required: Boolean(checked) } : g,
                              ),
                            )
                          }
                        />
                        <Label htmlFor={`grp-req-${gIdx}`} className="text-xs font-normal">
                          Required
                        </Label>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setOptionGroups((prev) => prev.filter((_, i) => i !== gIdx))}
                      >
                        <Trash2 className="size-3.5" />
                        Remove Group
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {group.values.map((val, vIdx) => (
                        <div
                          key={`${val.id}-${vIdx}`}
                          className="grid items-center gap-2 sm:grid-cols-4"
                        >
                          <Input
                            value={val.value}
                            placeholder="value (e.g. 3x3)"
                            onChange={(e) =>
                              setOptionGroups((prev) =>
                                prev.map((g, i) =>
                                  i === gIdx
                                    ? {
                                        ...g,
                                        values: g.values.map((v, j) =>
                                          j === vIdx ? { ...v, value: e.target.value } : v,
                                        ),
                                      }
                                    : g,
                                ),
                              )
                            }
                          />
                          <Input
                            value={val.label}
                            placeholder="Label (e.g. 3 × 3 in)"
                            onChange={(e) =>
                              setOptionGroups((prev) =>
                                prev.map((g, i) =>
                                  i === gIdx
                                    ? {
                                        ...g,
                                        values: g.values.map((v, j) =>
                                          j === vIdx ? { ...v, label: e.target.value } : v,
                                        ),
                                      }
                                    : g,
                                ),
                              )
                            }
                          />
                          <div className="flex items-center gap-2">
                            <Checkbox
                              id={`val-def-${gIdx}-${vIdx}`}
                              checked={val.isDefault}
                              onCheckedChange={(checked) =>
                                setOptionGroups((prev) =>
                                  prev.map((g, i) =>
                                    i === gIdx
                                      ? {
                                          ...g,
                                          values: g.values.map((v, j) => ({
                                            ...v,
                                            isDefault: j === vIdx ? Boolean(checked) : false,
                                          })),
                                        }
                                      : g,
                                  ),
                                )
                              }
                            />
                            <Label
                              htmlFor={`val-def-${gIdx}-${vIdx}`}
                              className="text-xs font-normal"
                            >
                              Default
                            </Label>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={group.values.length <= 1}
                            onClick={() =>
                              setOptionGroups((prev) =>
                                prev.map((g, i) =>
                                  i === gIdx
                                    ? { ...g, values: g.values.filter((_, j) => j !== vIdx) }
                                    : g,
                                ),
                              )
                            }
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setOptionGroups((prev) =>
                            prev.map((g, i) =>
                              i === gIdx
                                ? {
                                    ...g,
                                    values: [
                                      ...g.values,
                                      {
                                        id: `opt_new_${gIdx}_${g.values.length + 1}`,
                                        value: `value-${g.values.length + 1}`,
                                        label: `Option ${g.values.length + 1}`,
                                        isDefault: false,
                                        sortOrder: g.values.length,
                                      },
                                    ],
                                  }
                                : g,
                            ),
                          )
                        }
                      >
                        <Plus className="size-3.5" />
                        Add Value
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Button type="submit" disabled={upsertProductMutation.isPending}>
              {upsertProductMutation.isPending ? 'Saving...' : 'Save Product & Options'}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="pricing">
          <form onSubmit={handleSavePricing} className="space-y-6">
            <Card size="sm">
              <CardHeader>
                <CardTitle>Base Pricing &amp; Tax</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="price-base" className="text-xs text-muted-foreground">
                    Base Unit Price
                  </Label>
                  <Input
                    id="price-base"
                    type="number"
                    step="0.01"
                    min={0}
                    value={baseUnitPrice}
                    onChange={(e) => setBaseUnitPrice(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="price-currency" className="text-xs text-muted-foreground">
                    Currency
                  </Label>
                  <Input
                    id="price-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="price-tax" className="text-xs text-muted-foreground">
                    Tax Rate (e.g. 0.18)
                  </Label>
                  <Input
                    id="price-tax"
                    type="number"
                    step="0.01"
                    min={0}
                    max={1}
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                  />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <Checkbox
                    id="price-sample"
                    checked={isSamplePricing}
                    onCheckedChange={(checked) => setIsSamplePricing(Boolean(checked))}
                  />
                  <Label htmlFor="price-sample" className="text-sm font-normal">
                    Sample pricing
                  </Label>
                </div>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle>Option Price Adjustments</CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const firstGroup = optionGroups[0];
                    const firstVal = firstGroup?.values[0];
                    setOptionAdjustments((prev) => [
                      ...prev,
                      {
                        groupKey: firstGroup?.key ?? 'size',
                        optionValue: firstVal?.value ?? 'standard',
                        type: 'fixed',
                        amount: 0,
                      },
                    ]);
                  }}
                >
                  <Plus className="size-3.5" />
                  Add Adjustment
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {optionAdjustments.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No option adjustments configured.</p>
                ) : (
                  optionAdjustments.map((adj, idx) => (
                    <div key={idx} className="grid items-center gap-2 sm:grid-cols-5">
                      <Input
                        value={adj.groupKey}
                        placeholder="groupKey"
                        onChange={(e) =>
                          setOptionAdjustments((prev) =>
                            prev.map((a, i) =>
                              i === idx ? { ...a, groupKey: e.target.value } : a,
                            ),
                          )
                        }
                      />
                      <Input
                        value={adj.optionValue}
                        placeholder="optionValue"
                        onChange={(e) =>
                          setOptionAdjustments((prev) =>
                            prev.map((a, i) =>
                              i === idx ? { ...a, optionValue: e.target.value } : a,
                            ),
                          )
                        }
                      />
                      <Select
                        value={adj.type}
                        onValueChange={(val) => {
                          if (!val) return;
                          setOptionAdjustments((prev) =>
                            prev.map((a, i) =>
                              i === idx ? { ...a, type: val as PricingAdjustmentType } : a,
                            ),
                          );
                        }}
                      >
                        <SelectTrigger className="w-full" aria-label="Adjustment type">
                          <SelectValue>
                            {adj.type === 'fixed' ? 'Fixed (+/-)' : 'Multiplier (*)'}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fixed">Fixed (+/-)</SelectItem>
                          <SelectItem value="multiplier">Multiplier (*)</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        type="number"
                        step="0.01"
                        value={adj.amount}
                        onChange={(e) =>
                          setOptionAdjustments((prev) =>
                            prev.map((a, i) =>
                              i === idx ? { ...a, amount: Number(e.target.value) } : a,
                            ),
                          )
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setOptionAdjustments((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle>Quantity Breaks</CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setQuantityBreaks((prev) => [
                      ...prev,
                      { minQuantity: 100, discountPercent: 10, label: '10% volume discount' },
                    ])
                  }
                >
                  <Plus className="size-3.5" />
                  Add Break
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {quantityBreaks.map((brk, idx) => (
                  <div key={idx} className="grid items-center gap-2 sm:grid-cols-4">
                    <Input
                      type="number"
                      min={1}
                      value={brk.minQuantity}
                      placeholder="Min qty"
                      onChange={(e) =>
                        setQuantityBreaks((prev) =>
                          prev.map((b, i) =>
                            i === idx ? { ...b, minQuantity: Number(e.target.value) } : b,
                          ),
                        )
                      }
                    />
                    <Input
                      type="number"
                      min={0}
                      max={90}
                      value={brk.discountPercent}
                      placeholder="Discount %"
                      onChange={(e) =>
                        setQuantityBreaks((prev) =>
                          prev.map((b, i) =>
                            i === idx ? { ...b, discountPercent: Number(e.target.value) } : b,
                          ),
                        )
                      }
                    />
                    <Input
                      value={brk.label}
                      placeholder="Discount label"
                      onChange={(e) =>
                        setQuantityBreaks((prev) =>
                          prev.map((b, i) => (i === idx ? { ...b, label: e.target.value } : b)),
                        )
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuantityBreaks((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Button type="submit" disabled={upsertPricingMutation.isPending}>
              {upsertPricingMutation.isPending ? 'Saving...' : 'Validate & Save Pricing Rule'}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="template">
          <form onSubmit={handleSaveTemplate} className="space-y-6">
            <Card size="sm">
              <CardHeader>
                <CardTitle>Print-Area Bounds &amp; Editor Constraints</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-family" className="text-xs text-muted-foreground">
                      Product Family
                    </Label>
                    <Input
                      id="tpl-family"
                      value={productFamily}
                      onChange={(e) => setProductFamily(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-width" className="text-xs text-muted-foreground">
                      Print Width (mm)
                    </Label>
                    <Input
                      id="tpl-width"
                      type="number"
                      step="0.5"
                      min={1}
                      value={printAreaWidthMm}
                      onChange={(e) => setPrintAreaWidthMm(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-height" className="text-xs text-muted-foreground">
                      Print Height (mm)
                    </Label>
                    <Input
                      id="tpl-height"
                      type="number"
                      step="0.5"
                      min={1}
                      value={printAreaHeightMm}
                      onChange={(e) => setPrintAreaHeightMm(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-bleed" className="text-xs text-muted-foreground">
                      Bleed (mm)
                    </Label>
                    <Input
                      id="tpl-bleed"
                      type="number"
                      step="0.5"
                      min={0}
                      value={bleedMm}
                      onChange={(e) => setBleedMm(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-margin" className="text-xs text-muted-foreground">
                      Safe Margin (mm)
                    </Label>
                    <Input
                      id="tpl-margin"
                      type="number"
                      step="0.5"
                      min={0}
                      value={safeMarginMm}
                      onChange={(e) => setSafeMarginMm(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-dpi" className="text-xs text-muted-foreground">
                      Min DPI
                    </Label>
                    <Input
                      id="tpl-dpi"
                      type="number"
                      min={72}
                      value={minDpi}
                      onChange={(e) => setMinDpi(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-profile" className="text-xs text-muted-foreground">
                      Color Profile
                    </Label>
                    <Input
                      id="tpl-profile"
                      value={colorProfile}
                      onChange={(e) => setColorProfile(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-fonts" className="text-xs text-muted-foreground">
                      Supported Fonts (comma-separated)
                    </Label>
                    <Input
                      id="tpl-fonts"
                      value={supportedFontsText}
                      onChange={(e) => setSupportedFontsText(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tpl-naming" className="text-xs text-muted-foreground">
                      Output Naming Pattern
                    </Label>
                    <Input
                      id="tpl-naming"
                      value={outputNamingPattern}
                      onChange={(e) => setOutputNamingPattern(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="tpl-var-data"
                    checked={allowVariableData}
                    onCheckedChange={(checked) => setAllowVariableData(Boolean(checked))}
                  />
                  <Label htmlFor="tpl-var-data" className="text-sm font-normal">
                    Allow CSV variable-data placeholders (race numbers / bulk jobs)
                  </Label>
                </div>
                <Textarea
                  value={editorNotes}
                  onChange={(e) => setEditorNotes(e.target.value)}
                  rows={2}
                  placeholder="Editor & prepress notes..."
                />
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle>Placeholder Fitting Rules</CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPlaceholders((prev) => [
                      ...prev,
                      {
                        key: `field_${prev.length + 1}`,
                        label: `Field ${prev.length + 1}`,
                        xMm: 10,
                        yMm: 10,
                        widthMm: 40,
                        heightMm: 20,
                        shrinkToFit: true,
                        minFontPt: 10,
                        maxFontPt: 48,
                        letterSpacing: 0,
                      },
                    ])
                  }
                >
                  <Plus className="size-3.5" />
                  Add Placeholder
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {placeholders.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No variable placeholders configured.
                  </p>
                ) : (
                  placeholders.map((p, idx) => (
                    <div key={idx} className="space-y-2 rounded-2xl border border-border p-3">
                      <div className="grid items-center gap-2 sm:grid-cols-4">
                        <Input
                          value={p.key}
                          placeholder="Key"
                          onChange={(e) =>
                            setPlaceholders((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, key: e.target.value } : item,
                              ),
                            )
                          }
                        />
                        <Input
                          value={p.label}
                          placeholder="Label"
                          onChange={(e) =>
                            setPlaceholders((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, label: e.target.value } : item,
                              ),
                            )
                          }
                        />
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`ph-shrink-${idx}`}
                            checked={p.shrinkToFit}
                            onCheckedChange={(checked) =>
                              setPlaceholders((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, shrinkToFit: Boolean(checked) } : item,
                                ),
                              )
                            }
                          />
                          <Label htmlFor={`ph-shrink-${idx}`} className="text-xs font-normal">
                            Shrink to fit
                          </Label>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setPlaceholders((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          Remove
                        </Button>
                      </div>
                      <div className="grid gap-2 text-xs sm:grid-cols-6">
                        <Input
                          type="number"
                          value={p.xMm}
                          placeholder="X (mm)"
                          onChange={(e) =>
                            setPlaceholders((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, xMm: Number(e.target.value) } : item,
                              ),
                            )
                          }
                        />
                        <Input
                          type="number"
                          value={p.yMm}
                          placeholder="Y (mm)"
                          onChange={(e) =>
                            setPlaceholders((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, yMm: Number(e.target.value) } : item,
                              ),
                            )
                          }
                        />
                        <Input
                          type="number"
                          value={p.widthMm}
                          placeholder="W (mm)"
                          onChange={(e) =>
                            setPlaceholders((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, widthMm: Number(e.target.value) } : item,
                              ),
                            )
                          }
                        />
                        <Input
                          type="number"
                          value={p.heightMm}
                          placeholder="H (mm)"
                          onChange={(e) =>
                            setPlaceholders((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, heightMm: Number(e.target.value) } : item,
                              ),
                            )
                          }
                        />
                        <Input
                          type="number"
                          value={p.minFontPt}
                          placeholder="Min pt"
                          onChange={(e) =>
                            setPlaceholders((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, minFontPt: Number(e.target.value) } : item,
                              ),
                            )
                          }
                        />
                        <Input
                          type="number"
                          value={p.maxFontPt}
                          placeholder="Max pt"
                          onChange={(e) =>
                            setPlaceholders((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, maxFontPt: Number(e.target.value) } : item,
                              ),
                            )
                          }
                        />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Button type="submit" disabled={upsertTemplateMutation.isPending}>
              {upsertTemplateMutation.isPending ? 'Saving...' : 'Save Template Rules'}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="preview">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card size="sm">
              <CardHeader>
                <CardTitle>Server Quote Preview (Before Publish)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="preview-qty" className="text-xs text-muted-foreground">
                      Quantity
                    </Label>
                    <Input
                      id="preview-qty"
                      type="number"
                      min={minQuantity}
                      max={maxQuantity}
                      value={previewQty}
                      onChange={(e) => setPreviewQty(Number(e.target.value))}
                    />
                  </div>
                  {detail.product.optionGroups.map((g) => {
                    const selectedVal = previewOptions[g.key] ?? '';
                    const selectedLabel =
                      g.values.find((v) => v.value === selectedVal)?.label ?? selectedVal;
                    return (
                      <div key={g.id} className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">{g.label}</Label>
                        <Select
                          value={selectedVal}
                          onValueChange={(val) => {
                            if (val) setPreviewOptions((prev) => ({ ...prev, [g.key]: val }));
                          }}
                        >
                          <SelectTrigger className="w-full" aria-label={g.label}>
                            <SelectValue>{selectedLabel}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {g.values.map((v) => (
                              <SelectItem key={v.id} value={v.value}>
                                {v.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  })}
                </div>
                <Button
                  type="button"
                  size="sm"
                  disabled={previewMutation.isPending}
                  onClick={handlePreviewQuote}
                >
                  {previewMutation.isPending ? 'Calculating...' : 'Run Server Quote Preview'}
                </Button>

                {previewMutation.data && (
                  <div className="space-y-2 rounded-2xl border border-border bg-muted/30 p-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Unit Price</span>
                      <span className="font-medium">
                        {formatMoney(
                          previewMutation.data.breakdown.unitPrice,
                          previewMutation.data.breakdown.currency,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>
                        {formatMoney(
                          previewMutation.data.breakdown.subtotal,
                          previewMutation.data.breakdown.currency,
                        )}
                      </span>
                    </div>
                    {previewMutation.data.breakdown.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
                        <span>{previewMutation.data.breakdown.discountLabel ?? 'Discount'}</span>
                        <span>
                          -
                          {formatMoney(
                            previewMutation.data.breakdown.discountAmount,
                            previewMutation.data.breakdown.currency,
                          )}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Tax ({Math.round(previewMutation.data.breakdown.taxRate * 100)}%)
                      </span>
                      <span>
                        {formatMoney(
                          previewMutation.data.breakdown.taxAmount,
                          previewMutation.data.breakdown.currency,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 font-medium">
                      <span>Total</span>
                      <span>
                        {formatMoney(
                          previewMutation.data.breakdown.total,
                          previewMutation.data.breakdown.currency,
                        )}
                      </span>
                    </div>
                    {previewMutation.data.warnings.length > 0 && (
                      <div className="space-y-1 pt-2 text-xs text-amber-700 dark:text-amber-300">
                        {previewMutation.data.warnings.map((w, i) => (
                          <p key={i}>• {w}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardTitle>Product Audit History</CardTitle>
              </CardHeader>
              <CardContent>
                {detail.auditLogs.length === 0 ? (
                  <Empty className="border-0 py-6">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <History />
                      </EmptyMedia>
                      <EmptyTitle>No changes recorded</EmptyTitle>
                      <EmptyDescription>
                        Changes to options, pricing, or templates will appear here.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <div className="space-y-2">
                    {detail.auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="space-y-1 rounded-xl border border-border/70 p-3 text-xs"
                      >
                        <p className="font-medium text-foreground">{log.summary}</p>
                        <p className="text-muted-foreground">
                          {log.actorName} ({log.actorEmail}) ·{' '}
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </Section>
  );
}

export default ProductEditor;
