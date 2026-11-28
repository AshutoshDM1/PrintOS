import { useState } from 'react';
import { Code2, InfoCircle } from 'reicon-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CopyIconSwap } from './CopyIconSwap';

export interface SessionMcpKey {
  id: string;
  name: string;
  keyPrefix: string;
  rawKey: string;
}

interface McpConfigPanelProps {
  configSnippet: string;
  promptText: string;
  resolvedKey: string;
  hasLiveKey: boolean;
  hasExistingKeys: boolean;
  sessionKeys: SessionMcpKey[];
  selectedKeyId: string | null;
  onSelectKey: (id: string | null) => void;
}

type CopyTarget = 'json' | 'prompt' | 'headerKey' | 'headerValue';

export function McpConfigPanel({
  configSnippet,
  promptText,
  resolvedKey,
  hasLiveKey,
  hasExistingKeys,
  sessionKeys,
  selectedKeyId,
  onSelectKey,
}: McpConfigPanelProps) {
  const [copiedType, setCopiedType] = useState<CopyTarget | null>(null);
  const headerValue = `Bearer ${resolvedKey}`;

  async function handleCopy(text: string, type: CopyTarget, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      toast.success(`${label} copied`);
      setTimeout(() => setCopiedType((prev) => (prev === type ? null : prev)), 2000);
    } catch {
      toast.error('Unable to copy to clipboard');
    }
  }

  return (
    <section
      aria-labelledby="mcp-config-heading"
      className="flex h-full flex-col gap-4 rounded-2xl border border-border/60 bg-card/50 p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Code2 size={18} weight="Filled" />
          </div>
          <div className="space-y-0.5">
            <h2 id="mcp-config-heading" className="text-base font-medium text-foreground">
              Client Configuration
            </h2>
            <p className="text-sm text-muted-foreground">
              {hasLiveKey
                ? 'Includes your newly generated API key.'
                : 'Full setup prompt for your AI agent.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleCopy(configSnippet, 'json', 'MCP config')}
            className="h-9 shrink-0 gap-1.5 rounded-lg border-border/70 bg-background/60 px-3 text-sm shadow-none transition-[transform,colors] active:scale-[0.98]"
          >
            <CopyIconSwap copied={copiedType === 'json'} size={14} />
            {copiedType === 'json' ? 'Copied JSON' : 'Copy JSON'}
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => handleCopy(promptText, 'prompt', 'MCP setup prompt')}
            className="h-9 shrink-0 rounded-lg px-3.5 text-sm shadow-xs transition-[transform,colors] active:scale-[0.98]"
          >
            {copiedType === 'prompt' ? 'Copied Prompt' : 'Copy Prompt'}
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-border/50 bg-background/70 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-medium text-foreground">Manual Header Setup</p>
            {!hasLiveKey && hasExistingKeys ? (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger
                    type="button"
                    aria-label="API key hashing info"
                    className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <InfoCircle size={15} weight="Filled" />
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs text-sm leading-relaxed">
                    Existing keys are hashed and only shown once when created. Create a new key to
                    auto-fill it here, or paste your saved key after Bearer.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : null}
          </div>

          {sessionKeys.length > 0
            ? (() => {
                const selectedKey = sessionKeys.find((k) => k.id === selectedKeyId) ?? null;
                return (
                  <Select
                    value={selectedKeyId ?? ''}
                    onValueChange={(value) => onSelectKey(value || null)}
                  >
                    <SelectTrigger
                      aria-label="Select API key for header value"
                      className="h-9 w-full shrink-0 rounded-lg border-border/60 bg-muted/50 px-3 text-sm transition-colors hover:bg-muted sm:w-auto sm:min-w-56 sm:max-w-72"
                    >
                      <SelectValue placeholder="Select API key">
                        {selectedKey ? selectedKey.name : 'Select API key'}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent align="end" alignItemWithTrigger={false}>
                      {sessionKeys.map((keyItem) => (
                        <SelectItem key={keyItem.id} value={keyItem.id} className="text-sm">
                          {keyItem.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                );
              })()
            : null}
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-card/60 px-3.5 py-2.5">
            <div className="min-w-0">
              <span className="block text-xs text-muted-foreground">Header Key</span>
              <span className="block text-sm font-medium text-foreground">Authorization</span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => handleCopy('Authorization', 'headerKey', 'Header key')}
              aria-label="Copy header key Authorization"
              className="h-8 shrink-0 gap-1.5 rounded-md px-2.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <CopyIconSwap copied={copiedType === 'headerKey'} size={14} />
              {copiedType === 'headerKey' ? 'Copied' : 'Copy'}
            </Button>
          </div>

          <div className="flex items-start justify-between gap-3 rounded-lg border border-border/50 bg-card/60 px-3.5 py-2.5">
            <div className="min-w-0 flex-1">
              <span className="block text-xs text-muted-foreground">Header Value</span>
              <span className="block break-all text-sm font-medium text-foreground select-all">
                {headerValue}
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => handleCopy(headerValue, 'headerValue', 'Header value')}
              aria-label="Copy Bearer header value"
              className="h-8 shrink-0 gap-1.5 rounded-md px-2.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <CopyIconSwap copied={copiedType === 'headerValue'} size={14} />
              {copiedType === 'headerValue' ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>
      </div>

      <pre className="flex-1 overflow-hidden rounded-xl border border-border/50 bg-background/70 p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap break-all text-muted-foreground">
        {configSnippet}
      </pre>
    </section>
  );
}
