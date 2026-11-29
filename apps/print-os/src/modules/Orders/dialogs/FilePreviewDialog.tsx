'use client';

import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface StorefrontPreviewFile {
  url: string;
  fileName: string;
  mimeType: string;
  title?: string;
}

export interface FilePreviewDialogProps {
  file: StorefrontPreviewFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FilePreviewDialog({ file, open, onOpenChange }: FilePreviewDialogProps) {
  if (!file) return null;

  const isImage = file.mimeType.startsWith('image/');
  const isPdf = file.mimeType === 'application/pdf';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{file.title ?? 'File Preview'}</DialogTitle>
          <DialogDescription>
            {file.fileName} · {file.mimeType}
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted/25 p-2">
          {isImage ? (
            <img
              src={file.url}
              alt={file.fileName}
              className="max-h-[68vh] w-full rounded-xl object-contain"
            />
          ) : isPdf ? (
            <iframe
              src={file.url}
              title={file.fileName}
              className="h-[68vh] w-full rounded-xl border-0 bg-background"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Preview not available for {file.mimeType}. Use Open Original below to download.
            </p>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Open Original
          </a>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
