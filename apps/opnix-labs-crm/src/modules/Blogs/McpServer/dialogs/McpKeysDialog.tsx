import { Key } from 'reicon-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { type McpKeyItem, McpKeyRow } from '../components/McpKeyRow';

interface McpKeysDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: McpKeyItem[];
  isRevoking: boolean;
  revokingId?: string;
  isDeleting: boolean;
  deletingId?: string;
  onRevokeKey: (id: string) => void;
  onDeleteKey: (id: string) => void;
}

export function McpKeysDialog({
  open,
  onOpenChange,
  items,
  isRevoking,
  revokingId,
  isDeleting,
  deletingId,
  onRevokeKey,
  onDeleteKey,
}: McpKeysDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Key size={16} weight="Filled" />
            </div>
            <DialogTitle className="font-heading text-lg font-medium">
              All API Keys ({items.length})
            </DialogTitle>
          </div>
          <DialogDescription className="text-sm">
            Revoke active keys to block access, or permanently delete revoked keys.
          </DialogDescription>
        </DialogHeader>

        {items.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No API keys found.</p>
        ) : (
          <ScrollArea className="max-h-[55vh] pr-3">
            <ul className="divide-y divide-border/50">
              {items.map((item) => (
                <li key={item.id}>
                  <McpKeyRow
                    item={item}
                    isRevoking={isRevoking}
                    isDeleting={isDeleting}
                    isBusyRevoke={isRevoking && revokingId === item.id}
                    isBusyDelete={isDeleting && deletingId === item.id}
                    onRevokeKey={onRevokeKey}
                    onDeleteKey={onDeleteKey}
                  />
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
