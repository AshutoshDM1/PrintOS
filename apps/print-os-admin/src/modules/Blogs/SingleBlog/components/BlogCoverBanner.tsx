import { ImagePlus, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CoverImageDialog } from '../dialogs/CoverImageDialog';

interface BlogCoverBannerProps {
  coverImage: string;
  onChange: (nextUrl: string) => void;
}

export function BlogCoverBanner({ coverImage, onChange }: BlogCoverBannerProps) {
  const [open, setOpen] = useState(false);

  const trimmed = coverImage.trim();
  const hasImage = /^https?:\/\/.+|^\/.+/.test(trimmed);

  return (
    <>
      <div className="group relative shrink-0 overflow-hidden border-b border-border/60 bg-muted/20">
        {hasImage ? (
          <div className="relative h-40 w-full sm:h-44">
            <img src={trimmed} alt="Blog cover banner" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-black/35 to-black/20 opacity-20" />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setOpen(true)}
              aria-label="Update cover image"
              className="absolute top-3 right-3 h-8 gap-1.5 rounded-xl bg-background/85 px-3 text-xs shadow-sm backdrop-blur-sm transition-all hover:bg-background"
            >
              <Pencil className="size-3.5" />
              Edit Cover
            </Button>
          </div>
        ) : (
          <div className="flex h-20 items-center justify-between px-5">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <div className="flex size-8 items-center justify-center rounded-xl border border-border/60 bg-background/80">
                <ImagePlus className="size-4" />
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">Cover Banner</p>
                <p className="text-[11px] text-muted-foreground">
                  No cover image set for this article
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setOpen(true)}
              className="h-8 gap-1.5 rounded-xl text-xs"
            >
              <ImagePlus className="size-3.5" />
              Add Cover
            </Button>
          </div>
        )}
      </div>

      <CoverImageDialog
        open={open}
        onOpenChange={setOpen}
        coverImage={coverImage}
        onApply={onChange}
      />
    </>
  );
}
