import { Gear } from 'reicon-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface McpToolItem {
  name: string;
  desc: string;
}

interface McpToolsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tools: McpToolItem[];
}

export function McpToolsDialog({ open, onOpenChange, tools }: McpToolsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Gear size={16} weight="Filled" />
            </div>
            <DialogTitle className="font-heading text-lg font-medium">
              Exposed MCP Tools
            </DialogTitle>
          </div>
          <DialogDescription className="text-sm">
            Tools available to authenticated AI agents on this MCP endpoint.
          </DialogDescription>
        </DialogHeader>

        <ul className="divide-y divide-border/50">
          {tools.map((tool) => (
            <li key={tool.name} className="space-y-0.5 py-3 first:pt-1 last:pb-1">
              <p className="text-sm font-medium text-foreground">{tool.name}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{tool.desc}</p>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
