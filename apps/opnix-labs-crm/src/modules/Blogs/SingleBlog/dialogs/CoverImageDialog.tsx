import { Trash2 } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { RingFormInput } from '@/shared';

interface CoverImageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coverImage: string;
  onApply: (nextUrl: string) => void;
}

export function CoverImageDialog({
  open,
  onOpenChange,
  coverImage,
  onApply,
}: CoverImageDialogProps) {
  const [draftUrl, setDraftUrl] = useState(coverImage);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (open) {
      setDraftUrl(coverImage);
      setError(undefined);
    }
  }, [coverImage, open]);

  const hasImage = /^https?:\/\/.+|^\/.+/.test(coverImage.trim());

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = draftUrl.trim();
    if (next && !/^https?:\/\/.+|^\/.+/.test(next)) {
      setError('Enter a valid URL (https://...) or path (/...)');
      return;
    }
    setError(undefined);
    onApply(next);
    onOpenChange(false);
  }

  function handleRemove() {
    onApply('');
    setDraftUrl('');
    setError(undefined);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border-border/80 sm:max-w-md">
        <DialogHeader className="pb-2">
          <DialogTitle className="font-heading text-lg font-medium">
            Update Cover Banner
          </DialogTitle>
          <DialogDescription>
            Paste an image URL for the blog banner. File uploads will be supported here soon.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <RingFormInput
            id="blog-cover-dialog-url"
            label="Cover Image URL"
            value={draftUrl}
            onChange={(e) => {
              setDraftUrl(e.target.value);
              if (error) setError(undefined);
            }}
            error={error}
            placeholder="https://..."
            className="rounded-xl"
          />

          {/^https?:\/\/.+|^\/.+/.test(draftUrl.trim()) ? (
            <div className="overflow-hidden rounded-xl border border-border/60 bg-muted/30">
              <img src={draftUrl.trim()} alt="Cover preview" className="h-36 w-full object-cover" />
            </div>
          ) : null}

          <DialogFooter className="flex-row items-center justify-between sm:justify-between">
            {hasImage ? (
              <Button
                type="button"
                variant="ghost"
                onClick={handleRemove}
                className="gap-1.5 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
                Remove
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-xl">
                Apply Cover
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
