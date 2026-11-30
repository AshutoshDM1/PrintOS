'use client';

import Link from 'next/link';
import {
  Check,
  Download,
  FileText,
  Loader2,
  Pencil,
  Redo2,
  Save,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Logo } from '@/shared/Logo/Logo';

interface StudioHeaderProps {
  designName: string;
  onDesignNameChange: (name: string) => void;
  productBadge?: string;
  backHref?: string;
  backLabel: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  statusMessage: string | null;
  showSafeArea: boolean;
  onToggleSafeArea: () => void;
  isSaving: boolean;
  onSave: () => void;
  isExporting: boolean;
  onDownloadPng: () => void;
  onDownloadPdf: () => void;
  hasOrderCallback: boolean;
  orderActionLabel?: string;
  onUseForOrder: () => void;
  onClose?: () => void;
}

export function StudioHeader({
  designName,
  onDesignNameChange,
  productBadge,
  backHref,
  backLabel,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  statusMessage,
  showSafeArea,
  onToggleSafeArea,
  isSaving,
  onSave,
  isExporting,
  onDownloadPng,
  onDownloadPdf,
  hasOrderCallback,
  orderActionLabel = 'Use Design for Order',
  onUseForOrder,
  onClose,
}: StudioHeaderProps) {
  return (
    <header className="flex h-14 items-center justify-between gap-3 px-4 bg-card border-b border-border shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href="/"
          aria-label="Print OS Home"
          className="inline-flex items-center gap-2 whitespace-nowrap select-none shrink-0"
        >
          <Logo className="size-7 shrink-0" />
          <span className="font-heading text-lg tracking-tight text-foreground hidden sm:inline">
            Print OS
          </span>
        </Link>

        <TooltipProvider delay={150}>
          <Tooltip>
            <TooltipTrigger
              render={
                <div className="relative flex items-center group">
                  <Input
                    type="text"
                    value={designName}
                    onChange={(e) => onDesignNameChange(e.target.value)}
                    placeholder="Untitled design"
                    aria-label="Rename design"
                    className="h-8 w-40 sm:w-56 rounded-full border border-border/70 bg-muted/40 pl-3 pr-8 text-xs sm:text-sm font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-muted/70 focus-visible:border-ring focus-visible:bg-background"
                  />
                  <Pencil
                    className="pointer-events-none absolute right-2.5 size-3.5 text-muted-foreground group-hover:text-foreground transition-colors"
                    aria-hidden="true"
                  />
                </div>
              }
            />
            <TooltipContent side="bottom" sideOffset={6}>
              Click to rename design
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {productBadge ? (
          <span className="hidden lg:inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground truncate max-w-48">
            {productBadge}
          </span>
        ) : null}

        {backHref ? (
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={backHref} />}
            className="shrink-0"
          >
            <span className="hidden md:inline">{backLabel}</span>
          </Button>
        ) : null}

        {statusMessage ? (
          <span className="hidden xl:inline-flex items-center gap-1 text-xs text-emerald-600 shrink-0">
            <Check className="size-3.5" />
            {statusMessage}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden sm:flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={onUndo} disabled={!canUndo} title="Undo">
            <Undo2 className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onRedo} disabled={!canRedo} title="Redo">
            <Redo2 className="size-4" />
          </Button>
        </div>

        <Button
          variant={showSafeArea ? 'secondary' : 'outline'}
          size="sm"
          onClick={onToggleSafeArea}
          className="hidden md:inline-flex"
        >
          Safe Area
        </Button>

        <Button variant="outline" size="sm" onClick={onSave} disabled={isSaving}>
          {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          <span>Save</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="sm" disabled={isExporting} />}
          >
            <Download className="size-3.5" />
            <span>Export</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 rounded-xl p-1.5">
            <DropdownMenuItem
              onClick={onDownloadPng}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs cursor-pointer"
            >
              <Download className="size-3.5" />
              <span>Download PNG (2x)</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onDownloadPdf}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs cursor-pointer"
            >
              <FileText className="size-3.5" />
              <span>Download Print PDF</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {hasOrderCallback ? (
          <Button size="sm" onClick={onUseForOrder} disabled={isExporting || isSaving}>
            {isExporting || isSaving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Sparkles className="size-3.5" />
            )}
            <span>{orderActionLabel}</span>
          </Button>
        ) : null}

        {onClose ? (
          <Button variant="outline" size="sm" onClick={onClose} aria-label="Close studio">
            <X className="size-3.5" />
            <span className="hidden sm:inline">Close</span>
          </Button>
        ) : null}
      </div>
    </header>
  );
}
