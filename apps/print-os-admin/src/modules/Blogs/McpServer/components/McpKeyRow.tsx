import { Trash, Xmark } from 'reicon-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface McpKeyItem {
  id: string;
  name: string;
  keyPrefix: string;
  revokedAt: string | Date | null;
  lastUsedAt: string | Date | null;
}

interface McpKeyRowProps {
  item: McpKeyItem;
  isRevoking: boolean;
  isDeleting: boolean;
  isBusyRevoke: boolean;
  isBusyDelete: boolean;
  onRevokeKey: (id: string) => void;
  onDeleteKey: (id: string) => void;
}

export function McpKeyRow({
  item,
  isRevoking,
  isDeleting,
  isBusyRevoke,
  isBusyDelete,
  onRevokeKey,
  onDeleteKey,
}: McpKeyRowProps) {
  const isRevoked = Boolean(item.revokedAt);

  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-base font-medium text-foreground">{item.name}</p>
          <Badge
            variant="outline"
            className={
              isRevoked
                ? 'rounded-md border-border/60 bg-muted/50 px-2 py-0.5 text-xs font-medium text-muted-foreground'
                : 'rounded-md border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400'
            }
          >
            {isRevoked ? 'Revoked' : 'Active'}
          </Badge>
        </div>
        <p className="text-sm tabular-nums text-muted-foreground">
          {item.keyPrefix} ·{' '}
          {isRevoked
            ? `Revoked ${new Date(item.revokedAt!).toLocaleDateString()}`
            : item.lastUsedAt
              ? `Last used ${new Date(item.lastUsedAt).toLocaleDateString()}`
              : 'Never used'}
        </p>
      </div>

      {isRevoked ? (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={isDeleting || isRevoking}
          onClick={() => onDeleteKey(item.id)}
          aria-label={`Permanently delete API key ${item.name}`}
          className="h-9 shrink-0 gap-1.5 rounded-lg px-3 text-sm text-destructive transition-[transform,colors] active:scale-[0.97] hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash size={15} weight="Filled" />
          {isBusyDelete ? 'Deleting...' : 'Delete'}
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={isRevoking || isDeleting}
          onClick={() => onRevokeKey(item.id)}
          aria-label={`Revoke API key ${item.name}`}
          className="h-9 shrink-0 gap-1.5 rounded-lg px-3 text-sm text-muted-foreground transition-[transform,colors] active:scale-[0.97] hover:bg-destructive/10 hover:text-destructive"
        >
          <Xmark size={15} weight="Filled" />
          {isBusyRevoke ? 'Revoking...' : 'Revoke'}
        </Button>
      )}
    </div>
  );
}
