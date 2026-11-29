import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ALLOWED_ARTWORK_MIME_TYPES,
  type AdminDraftSummaryDTO,
  MAX_PROOF_SIZE_BYTES,
} from '@print-os/api-contract';
import { AlertTriangle, FileCheck2, FileUp, Send } from 'lucide-react';
import { toast } from 'sonner';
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
import { Textarea } from '@/components/ui/textarea';

type AllowedProofMime = (typeof ALLOWED_ARTWORK_MIME_TYPES)[number];

export interface PublishProofDialogProps {
  draft: AdminDraftSummaryDTO | null;
  open: boolean;
  initialMode?: 'artwork' | 'upload';
  onOpenChange: (open: boolean) => void;
  onConfirmStatusOnly: (draftId: string, previewNote?: string) => Promise<void>;
  onConfirmWithFile: (payload: {
    draftId: string;
    fileName: string;
    mimeType: AllowedProofMime;
    sizeBytes: number;
    contentBase64: string;
    previewNote?: string;
  }) => Promise<void>;
  isSubmitting?: boolean;
}

export function PublishProofDialog({
  draft,
  open,
  initialMode = 'artwork',
  onOpenChange,
  onConfirmStatusOnly,
  onConfirmWithFile,
  isSubmitting = false,
}: PublishProofDialogProps) {
  const [mode, setMode] = useState<'artwork' | 'upload'>(initialMode);
  const [note, setNote] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    fileName: string;
    mimeType: AllowedProofMime;
    sizeBytes: number;
    contentBase64: string;
  } | null>(null);

  if (!draft) return null;

  const isPending = draft.latestProof?.status === 'pending';

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_ARTWORK_MIME_TYPES.includes(file.type as AllowedProofMime)) {
      toast.error('Unsupported proof format. Allowed: PNG, JPG, WebP, SVG, or PDF.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_PROOF_SIZE_BYTES) {
      toast.error('Proof file exceeds the 15 MB maximum limit.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedFile({
          fileName: file.name,
          mimeType: file.type as AllowedProofMime,
          sizeBytes: file.size,
          contentBase64: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'upload') {
      if (!selectedFile) {
        toast.error('Please select a revised proof file to upload.');
        return;
      }
      await onConfirmWithFile({
        draftId: draft.id,
        ...selectedFile,
        previewNote: note.trim() || undefined,
      });
    } else {
      await onConfirmStatusOnly(draft.id, note.trim() || undefined);
    }
    setNote('');
    setSelectedFile(null);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setSelectedFile(null);
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {mode === 'artwork'
                ? 'Publish Uploaded Artwork as Proof'
                : isPending
                  ? 'Upload & Publish Proof'
                  : 'Upload & Publish Revised Proof'}
            </DialogTitle>
            <DialogDescription>
              {draft.productName} · {draft.customerName ?? draft.customerEmail ?? draft.id}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-border/60 bg-muted/40 p-1">
            <Button
              type="button"
              size="sm"
              variant={mode === 'artwork' ? 'default' : 'ghost'}
              className="h-8 text-xs"
              onClick={() => setMode('artwork')}
            >
              <FileCheck2 className="size-3.5" aria-hidden="true" />
              Use Uploaded Artwork
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'upload' ? 'default' : 'ghost'}
              className="h-8 text-xs"
              onClick={() => setMode('upload')}
            >
              <FileUp className="size-3.5" aria-hidden="true" />
              Upload Revised File
            </Button>
          </div>

          {draft.latestProof?.changeRequestNote && (
            <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
              <AlertTriangle />
              <AlertDescription>
                Customer requested: {draft.latestProof.changeRequestNote}
              </AlertDescription>
            </Alert>
          )}

          {mode === 'artwork' ? (
            <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-xs">
              <p className="font-medium text-foreground">Print-ready customer upload</p>
              <p className="mt-1 text-muted-foreground">
                Uses <span className="font-medium text-foreground">{draft.artworkFileName}</span>{' '}
                directly as the proof for customer preview and approval — no re-upload needed.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="proof-file-input" className="text-xs font-medium text-foreground">
                Attach revised proof file (PNG, JPG, WebP, SVG, PDF up to 15 MB)
              </Label>
              <Input
                id="proof-file-input"
                type="file"
                accept={ALLOWED_ARTWORK_MIME_TYPES.join(',')}
                onChange={handleFileChange}
              />
              {selectedFile && (
                <p className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                  <FileUp className="size-3.5" aria-hidden="true" />
                  <span>
                    Ready to upload: {selectedFile.fileName} (
                    {(selectedFile.sizeBytes / 1024).toFixed(1)} KB)
                  </span>
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="prepress-note" className="text-xs font-medium text-foreground">
              Prepress note for customer (optional)
            </Label>
            <Textarea
              id="prepress-note"
              placeholder="e.g. Bleed and cutline verified; ready for your approval."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || (mode === 'upload' && !selectedFile)}>
              <Send className="size-3.5" aria-hidden="true" />
              {isSubmitting
                ? 'Publishing...'
                : mode === 'upload'
                  ? 'Upload & Publish Proof'
                  : 'Publish Artwork as Proof'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
