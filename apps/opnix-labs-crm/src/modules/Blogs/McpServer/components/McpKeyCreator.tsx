import {
  blur,
  transition as motionTransition,
  useTempoTransition,
} from '@animate-ui/react/utils/motion';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';
import { Key, Plus, Xmark } from 'reicon-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CopyIconSwap } from './CopyIconSwap';

interface McpKeyCreatorProps {
  isPending: boolean;
  newRawKey: string | null;
  onCreateKey: (name: string) => void;
  onDismissNewKey: () => void;
}

export function McpKeyCreator({
  isPending,
  newRawKey,
  onCreateKey,
  onDismissNewKey,
}: McpKeyCreatorProps) {
  const [keyName, setKeyName] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const inputId = useId();
  const enterTransition = useTempoTransition(motionTransition.reveal);
  const dismissTransition = useTempoTransition(motionTransition.dismiss);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = keyName.trim();
    if (!trimmed) return;
    onCreateKey(trimmed);
    setKeyName('');
    setCopiedKey(false);
  }

  async function handleCopyKey() {
    if (!newRawKey) return;
    try {
      await navigator.clipboard.writeText(newRawKey);
      setCopiedKey(true);
      toast.success('API key copied');
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      toast.error('Unable to copy to clipboard');
    }
  }

  return (
    <section
      aria-labelledby={`${inputId}-heading`}
      className="space-y-4 rounded-2xl border border-border/60 bg-card/50 p-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Key size={18} weight="Filled" />
        </div>
        <div className="space-y-0.5">
          <h2 id={`${inputId}-heading`} className="text-base font-medium text-foreground">
            Generate API Key
          </h2>
          <p className="text-sm text-muted-foreground">
            Issue a scoped bearer token for Cursor, Claude Desktop, or custom MCP clients.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1.5">
          <label htmlFor={inputId} className="block text-sm font-medium text-muted-foreground">
            Client name
          </label>
          <Input
            id={inputId}
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            placeholder="e.g. Cursor, Claude Desktop"
            className="h-10 rounded-xl border-border/70 bg-background/70 text-sm shadow-none"
          />
        </div>
        <Button
          type="submit"
          disabled={isPending || !keyName.trim()}
          className="h-10 gap-1.5 rounded-xl px-4 text-sm shadow-xs transition-[transform,colors] active:scale-[0.98]"
        >
          <Plus size={16} weight="Filled" />
          {isPending ? 'Creating...' : 'Create Key'}
        </Button>
      </form>

      <AnimatePresence initial={false}>
        {newRawKey ? (
          <motion.div
            key={newRawKey}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -4, filter: blur.surface }}
            animate={{
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: enterTransition,
            }}
            exit={{
              opacity: 0,
              y: -4,
              filter: blur.surface,
              transition: dismissTransition,
            }}
            className="space-y-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                Copy your API key now — it will not be shown again.
              </p>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                onClick={onDismissNewKey}
                aria-label="Dismiss new API key banner"
                className="text-muted-foreground transition-[transform,colors] active:scale-[0.95] hover:text-foreground"
              >
                <Xmark size={15} weight="Filled" />
              </Button>
            </div>

            <div className="flex items-start justify-between gap-2 rounded-lg border border-border/50 bg-background/80 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1 break-all text-foreground select-all">
                {newRawKey}
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleCopyKey}
                className="h-8 shrink-0 gap-1.5 rounded-md px-2.5 text-sm transition-[transform,colors] active:scale-[0.97]"
              >
                <CopyIconSwap copied={copiedKey} size={14} />
                {copiedKey ? 'Copied' : 'Copy'}
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
