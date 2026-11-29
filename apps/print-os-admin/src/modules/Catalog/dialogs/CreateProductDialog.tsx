import { useState, type FormEvent } from 'react';
import type { CatalogCategoryDTO } from '@print-os/api-contract';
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

export interface CreateProductDialogProps {
  categories: CatalogCategoryDTO[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: {
    categoryId: string;
    name: string;
    slug: string;
    tagline: string;
  }) => Promise<void>;
  isSubmitting?: boolean;
}

export function CreateProductDialog({
  categories,
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: CreateProductDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <CreateProductFormInner
            categories={categories}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
            isSubmitting={isSubmitting}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateProductFormInner({
  categories,
  onCancel,
  onSubmit,
  isSubmitting,
}: {
  categories: CatalogCategoryDTO[];
  onCancel: () => void;
  onSubmit: (values: {
    categoryId: string;
    name: string;
    slug: string;
    tagline: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [tagline, setTagline] = useState('');

  const selectedCategoryName =
    categories.find((c) => c.id === categoryId)?.name ?? 'Select category';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit({
      categoryId,
      name: name.trim(),
      slug: slug.trim(),
      tagline: tagline.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Create Draft Product</DialogTitle>
        <DialogDescription>
          Starts in Coming soon status so you can configure options, pricing, and template bounds.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Category</Label>
          <Select
            value={categoryId}
            onValueChange={(val) => {
              if (val) setCategoryId(val);
            }}
          >
            <SelectTrigger className="w-full" aria-label="Product category">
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
          <Label htmlFor="new-prod-name" className="text-xs text-muted-foreground">
            Product name
          </Label>
          <Input
            id="new-prod-name"
            placeholder="e.g. Holographic Stickers"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-prod-slug" className="text-xs text-muted-foreground">
            Product slug
          </Label>
          <Input
            id="new-prod-slug"
            placeholder="e.g. holographic-stickers"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-prod-tagline" className="text-xs text-muted-foreground">
            Short tagline
          </Label>
          <Input
            id="new-prod-tagline"
            placeholder="e.g. Iridescent die-cut vinyl"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            required
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting || !categoryId}>
          {isSubmitting ? 'Creating...' : 'Create & Configure'}
        </Button>
      </DialogFooter>
    </form>
  );
}
