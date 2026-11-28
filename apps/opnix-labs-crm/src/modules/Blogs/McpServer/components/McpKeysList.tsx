import { transition as motionTransition, useTempoTransition } from '@animate-ui/react/utils/motion';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Key } from 'reicon-react';
import { Button } from '@/components/ui/button';
import { type McpKeyItem, McpKeyRow } from './McpKeyRow';

const VISIBLE_KEYS_LIMIT = 2;

interface McpKeysListProps {
  items: McpKeyItem[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isRevoking: boolean;
  revokingId?: string;
  isDeleting: boolean;
  deletingId?: string;
  onRevokeKey: (id: string) => void;
  onDeleteKey: (id: string) => void;
  onViewAll: () => void;
}

export function McpKeysList({
  items,
  isLoading,
  isError,
  error,
  isRevoking,
  revokingId,
  isDeleting,
  deletingId,
  onRevokeKey,
  onDeleteKey,
  onViewAll,
}: McpKeysListProps) {
  const enterTransition = useTempoTransition(motionTransition.fade);
  const visibleItems = items.slice(0, VISIBLE_KEYS_LIMIT);

  return (
    <section
      aria-labelledby="mcp-keys-heading"
      className="flex flex-1 flex-col gap-4 rounded-2xl border border-border/60 bg-card/50 p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="mcp-keys-heading" className="text-base font-medium text-foreground">
          API Keys
        </h2>
        {items.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onViewAll}
            className="h-8 rounded-lg px-2.5 text-sm tabular-nums text-muted-foreground transition-[transform,colors] active:scale-[0.98] hover:text-foreground"
          >
            View all ({items.length})
          </Button>
        ) : null}
      </div>

      {isError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/5 p-3.5 text-sm text-destructive"
        >
          <AlertCircle size={18} weight="Filled" className="mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <p className="font-medium">Unable to load API keys</p>
            <p className="text-destructive/80">
              {error instanceof Error ? error.message : 'Please try again shortly.'}
            </p>
          </div>
        </div>
      ) : isLoading ? (
        <div className="space-y-2.5" aria-busy="true" aria-label="Loading API keys">
          {[0, 1].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 rounded-xl border border-border/40 bg-background/40 px-3.5 py-3"
            >
              <div className="space-y-1.5">
                <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
                <div className="h-3 w-44 animate-pulse rounded bg-muted/70" />
              </div>
              <div className="h-7 w-16 animate-pulse rounded-lg bg-muted/70" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-background/30 px-4 py-8 text-center">
          <div className="mb-2 flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Key size={16} weight="Filled" />
          </div>
          <p className="text-sm font-medium text-foreground">No API keys yet</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Create a key above to authenticate your MCP client.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border/50">
          <AnimatePresence initial={false}>
            {visibleItems.map((item) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0, transition: enterTransition }}
              >
                <McpKeyRow
                  item={item}
                  isRevoking={isRevoking}
                  isDeleting={isDeleting}
                  isBusyRevoke={isRevoking && revokingId === item.id}
                  isBusyDelete={isDeleting && deletingId === item.id}
                  onRevokeKey={onRevokeKey}
                  onDeleteKey={onDeleteKey}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
