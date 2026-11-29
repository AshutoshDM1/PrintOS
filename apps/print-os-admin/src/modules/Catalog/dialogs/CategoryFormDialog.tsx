import { useState, type FormEvent } from 'react';
import type {
  CatalogCategoryDTO,
  CategoryStatus,
  UpsertCategoryInput,
} from '@print-os/api-contract';
import { AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const RESTRICTED_SLUGS = new Set(['trophies', 'laser-cut-work']);

export interface CategoryFormDialogProps {
  category: CatalogCategoryDTO | null;
  defaultSortOrder: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: UpsertCategoryInput) => Promise<void>;
  isSubmitting?: boolean;
}

export function CategoryFormDialog({
  category,
  defaultSortOrder,
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: CategoryFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <CategoryFormInner
            key={category?.id ?? 'new'}
            category={category}
            defaultSortOrder={defaultSortOrder}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
            isSubmitting={isSubmitting}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CategoryFormInner({
  category,
  defaultSortOrder,
  onCancel,
  onSubmit,
  isSubmitting,
}: {
  category: CatalogCategoryDTO | null;
  defaultSortOrder: number;
  onCancel: () => void;
  onSubmit: (input: UpsertCategoryInput) => Promise<void>;
  isSubmitting: boolean;
}) {
  const [slug, setSlug] = useState(category?.slug ?? '');
  const [name, setName] = useState(category?.name ?? '');
  const [tagline, setTagline] = useState(category?.tagline ?? '');
  const [specs, setSpecs] = useState(category?.specs ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [status, setStatus] = useState<CategoryStatus>(category?.status ?? 'coming_soon');
  const [sortOrder, setSortOrder] = useState(category?.sortOrder ?? defaultSortOrder);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit({
      id: category?.id,
      slug: slug.trim(),
      name: name.trim(),
      tagline: tagline.trim(),
      specs: specs.trim(),
      description: description.trim(),
      status,
      sortOrder: Number(sortOrder) || 0,
      confirmActivateRestricted: false,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>
          {category ? `Edit Category: ${category.name}` : 'Create Category'}
        </DialogTitle>
        <DialogDescription>
          Manage storefront print division details and visibility status.
        </DialogDescription>
      </DialogHeader>

      {RESTRICTED_SLUGS.has(slug) && (
        <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
          <AlertTriangle />
          <AlertDescription>
            Trophies and Laser-cut Work must remain &quot;Coming soon&quot; until production options
            and rates are confirmed.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cat-name" className="text-xs text-muted-foreground">
            Name
          </Label>
          <Input
            id="cat-name"
            placeholder="e.g. Labels & Stickers"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cat-slug" className="text-xs text-muted-foreground">
            Slug
          </Label>
          <Input
            id="cat-slug"
            placeholder="e.g. labels-stickers"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cat-tagline" className="text-xs text-muted-foreground">
            Tagline
          </Label>
          <Input
            id="cat-tagline"
            placeholder="Short division tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cat-specs" className="text-xs text-muted-foreground">
            Specs summary
          </Label>
          <Input
            id="cat-specs"
            placeholder="e.g. Matte, gloss & clear vinyl"
            value={specs}
            onChange={(e) => setSpecs(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Status</Label>
          <Select
            value={status}
            onValueChange={(val) => {
              if (val) setStatus(val as CategoryStatus);
            }}
          >
            <SelectTrigger className="w-full" aria-label="Category status">
              <SelectValue>{status === 'active' ? 'Active' : 'Coming soon'}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="coming_soon">Coming soon</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cat-sort" className="text-xs text-muted-foreground">
            Sort order
          </Label>
          <Input
            id="cat-sort"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cat-desc" className="text-xs text-muted-foreground">
          Description
        </Label>
        <Textarea
          id="cat-desc"
          placeholder="Category description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          required
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Category'}
        </Button>
      </DialogFooter>
    </form>
  );
}
