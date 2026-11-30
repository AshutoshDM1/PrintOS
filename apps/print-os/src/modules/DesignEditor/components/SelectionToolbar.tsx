'use client';

import type { FabricObject } from 'fabric';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Italic,
  Lock,
  Trash2,
  Underline,
  Unlock,
} from 'lucide-react';
import { HexColorPicker } from 'react-colorful';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FONT_FAMILIES, type SelectionState } from '../types';

interface SelectionToolbarProps {
  selection: SelectionState | null;
  onUpdateObject: (updater: (obj: FabricObject) => void) => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function SelectionToolbar({
  selection,
  onUpdateObject,
  onBringForward,
  onSendBackward,
  onDuplicate,
  onDelete,
}: SelectionToolbarProps) {
  return (
    <div className="h-12 px-4 bg-card border-b border-border flex items-center gap-1.5 overflow-x-auto shrink-0">
      {selection ? (
        <>
          <Popover>
            <PopoverTrigger
              render={
                <Button variant="outline" size="sm" className="gap-1.5 px-2.5">
                  <span
                    className="size-3.5 rounded-full border border-border"
                    style={{ backgroundColor: selection.fill }}
                  />
                  <span className="text-xs">Color</span>
                </Button>
              }
            />
            <PopoverContent align="start" className="w-auto p-3">
              <HexColorPicker
                color={selection.fill}
                onChange={(c) => onUpdateObject((o) => o.set('fill', c))}
              />
            </PopoverContent>
          </Popover>

          {selection.type === 'i-text' && (
            <>
              <Select
                value={selection.fontFamily ?? FONT_FAMILIES[0]}
                onValueChange={(val) => {
                  if (val) onUpdateObject((o) => o.set('fontFamily', val));
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-40 rounded-lg border-border bg-background text-xs"
                >
                  <SelectValue>
                    {(selection.fontFamily ?? FONT_FAMILIES[0]).split(',')[0]}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {FONT_FAMILIES.map((f) => (
                    <SelectItem key={f} value={f} className="text-xs">
                      {f.split(',')[0]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                type="number"
                min={8}
                max={320}
                value={selection.fontSize ?? 36}
                onChange={(e) =>
                  onUpdateObject((o) =>
                    o.set('fontSize', Math.max(8, Number(e.target.value) || 12)),
                  )
                }
                className="h-8 w-16 rounded-lg border-border bg-background px-2 text-xs"
              />

              <Button
                variant={selection.fontWeight === 'bold' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() =>
                  onUpdateObject((o) =>
                    o.set('fontWeight', selection.fontWeight === 'bold' ? 'normal' : 'bold'),
                  )
                }
                title="Bold"
              >
                <Bold className="size-3.5" />
              </Button>
              <Button
                variant={selection.fontStyle === 'italic' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() =>
                  onUpdateObject((o) =>
                    o.set('fontStyle', selection.fontStyle === 'italic' ? 'normal' : 'italic'),
                  )
                }
                title="Italic"
              >
                <Italic className="size-3.5" />
              </Button>
              <Button
                variant={selection.underline ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => onUpdateObject((o) => o.set('underline', !selection.underline))}
                title="Underline"
              >
                <Underline className="size-3.5" />
              </Button>
              <Button
                variant={selection.textAlign === 'left' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => onUpdateObject((o) => o.set('textAlign', 'left'))}
                title="Align Left"
              >
                <AlignLeft className="size-3.5" />
              </Button>
              <Button
                variant={selection.textAlign === 'center' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => onUpdateObject((o) => o.set('textAlign', 'center'))}
                title="Align Center"
              >
                <AlignCenter className="size-3.5" />
              </Button>
              <Button
                variant={selection.textAlign === 'right' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => onUpdateObject((o) => o.set('textAlign', 'right'))}
                title="Align Right"
              >
                <AlignRight className="size-3.5" />
              </Button>
            </>
          )}

          <Button variant="ghost" size="icon-sm" onClick={onBringForward} title="Bring Forward">
            <ArrowUp className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onSendBackward} title="Send Backward">
            <ArrowDown className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onDuplicate} title="Duplicate">
            <Copy className="size-3.5" />
          </Button>
          <Button
            variant={selection.locked ? 'secondary' : 'ghost'}
            size="icon-sm"
            onClick={() =>
              onUpdateObject((o) => {
                const next = !selection.locked;
                o.set({
                  lockMovementX: next,
                  lockMovementY: next,
                  lockRotation: next,
                  lockScalingX: next,
                  lockScalingY: next,
                });
              })
            }
            title={selection.locked ? 'Unlock' : 'Lock'}
          >
            {selection.locked ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onDelete}
            title="Delete"
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </>
      ) : (
        <span className="text-xs text-muted-foreground">
          Select any element on the canvas to edit properties, or add items from the left panel.
        </span>
      )}
    </div>
  );
}
