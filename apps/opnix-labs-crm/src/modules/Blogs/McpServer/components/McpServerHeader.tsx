import { useState } from 'react';
import { Gear } from 'reicon-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Heading } from '@/shared';
import { CopyIconSwap } from './CopyIconSwap';

interface McpServerHeaderProps {
  activeKeyCount?: number;
  endpointUrl: string;
  toolsCount: number;
  onOpenTools: () => void;
}

export function McpServerHeader({
  activeKeyCount,
  endpointUrl,
  toolsCount,
  onOpenTools,
}: McpServerHeaderProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  async function handleCopyEndpoint() {
    try {
      await navigator.clipboard.writeText(endpointUrl);
      setCopiedUrl(true);
      toast.success('MCP endpoint URL copied');
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast.error('Unable to copy to clipboard');
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <Heading
        title="MCP Server"
        description="Connect AI agents to manage Opnix Labs blogs over HTTP with API key authentication."
        badge={
          typeof activeKeyCount === 'number'
            ? `${activeKeyCount} active ${activeKeyCount === 1 ? 'key' : 'keys'}`
            : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopyEndpoint}
          aria-label="Copy MCP endpoint URL"
          className="h-9 max-w-full gap-2 rounded-xl border-border/70 bg-card/60 px-3 text-sm text-muted-foreground shadow-none transition-[transform,colors] active:scale-[0.98] hover:text-foreground"
        >
          <CopyIconSwap copied={copiedUrl} size={15} />
          <span className="truncate">{copiedUrl ? 'Endpoint copied' : endpointUrl}</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenTools}
          className="h-9 gap-1.5 rounded-xl border-border/70 bg-card/60 px-3 text-sm text-muted-foreground shadow-none transition-[transform,colors] active:scale-[0.98] hover:text-foreground"
        >
          <Gear size={15} weight="Filled" className="shrink-0" />
          <span>Tools ({toolsCount})</span>
        </Button>
      </div>
    </div>
  );
}
