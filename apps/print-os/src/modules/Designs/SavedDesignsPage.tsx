'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Palette, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useDeleteDesign, useSavedDesigns } from '@/hooks/useDesigns';
import { isFabricDesignJson, type SavedDesign } from '@/services';
import { Breadcrumb, PageHeader, Section } from '@/shared';

function DesignPreview({ design }: { design: SavedDesign }) {
  if (isFabricDesignJson(design.designJson)) {
    if (design.designJson.thumbnailDataUrl) {
      return (
        <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted/40 flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={design.designJson.thumbnailDataUrl}
            alt={design.name}
            className="h-full w-full object-contain"
          />
        </div>
      );
    }

    return (
      <div className="aspect-[4/3] w-full rounded-2xl border border-border bg-muted/40 flex flex-col items-center justify-center gap-1.5 text-muted-foreground">
        <Palette className="size-6" />
        <span className="text-xs">
          {design.designJson.width} × {design.designJson.height}
        </span>
      </div>
    );
  }

  return (
    <div
      className="aspect-[4/3] w-full rounded-2xl border border-border flex items-center justify-center p-4 text-center overflow-hidden"
      style={{
        backgroundColor: design.designJson.backgroundColor,
        color: design.designJson.textColor,
      }}
    >
      <span className="text-sm font-medium line-clamp-2">
        {design.designJson.text || 'Legacy Design'}
      </span>
    </div>
  );
}

export function SavedDesignsPage() {
  const { data: designsData, isLoading } = useSavedDesigns();
  const deleteDesignMutation = useDeleteDesign();
  const [search, setSearch] = useState('');

  const filteredDesigns = useMemo(() => {
    const items = designsData?.items ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q));
  }, [designsData?.items, search]);

  return (
    <Section className="py-10 sm:py-14">
      <div className="space-y-8">
        <div>
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Saved Designs' }]} />
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <PageHeader
              title="Saved Designs"
              description="Create reusable print templates in the Design Studio, or open any saved design to edit and attach to a product order."
            />
            <Link
              href="/editor"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-neutral-950 px-5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
            >
              <Plus className="size-3.5" />
              <span>Create New Design</span>
            </Link>
          </div>
        </div>

        {(designsData?.items.length ?? 0) > 0 ? (
          <div className="relative max-w-sm">
            <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved designs..."
              className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {['skeleton-1', 'skeleton-2', 'skeleton-3'].map((skeletonKey) => (
              <div
                key={skeletonKey}
                className="rounded-3xl border border-border bg-card p-4 space-y-4 animate-pulse"
              >
                <div className="aspect-[4/3] w-full rounded-2xl bg-muted" />
                <div className="h-4 w-2/3 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : !filteredDesigns.length ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center space-y-4">
            <Palette className="size-8 mx-auto text-muted-foreground" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                {search.trim() ? 'No matching designs found' : 'No saved designs yet'}
              </p>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                {search.trim()
                  ? 'Try a different search term or create a new design.'
                  : 'Open the Design Studio to create custom templates with text, shapes, photos, and print-ready exports.'}
              </p>
            </div>
            {!search.trim() ? (
              <div>
                <Link
                  href="/editor"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-neutral-950 px-5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
                >
                  <Plus className="size-3.5" />
                  <span>Create New Design</span>
                </Link>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDesigns.map((dsn) => (
              <div
                key={dsn.id}
                className="rounded-3xl border border-border bg-card p-4 flex flex-col gap-4 shadow-sm"
              >
                <Link
                  href={`/editor?designId=${encodeURIComponent(dsn.id)}`}
                  className="block group"
                >
                  <DesignPreview design={dsn} />
                </Link>

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-medium text-foreground truncate">{dsn.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {dsn.designJson.orientation} · Updated{' '}
                      {new Date(dsn.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={deleteDesignMutation.isPending}
                    onClick={() => deleteDesignMutation.mutate(dsn.id)}
                    aria-label={`Delete ${dsn.name}`}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href={`/editor?designId=${encodeURIComponent(dsn.id)}`}
                    className="inline-flex flex-1 h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                  >
                    <Pencil className="size-3.5" />
                    <span>Edit in Studio</span>
                  </Link>
                  <Link
                    href={`/products?designId=${encodeURIComponent(dsn.id)}`}
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        window.sessionStorage.setItem('printos_pending_design_id', dsn.id);
                      }
                    }}
                    className="inline-flex flex-1 h-9 items-center justify-center gap-1 rounded-full bg-neutral-950 px-3 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
                  >
                    <span>Start Order</span>
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
