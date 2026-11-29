'use client';

import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface ContactInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const ContactInput = forwardRef<HTMLInputElement, ContactInputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    return (
      <div className="w-full">
        <label htmlFor={id} className="block text-xs sm:text-sm font-medium text-foreground mb-1.5">
          {label}
        </label>
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full rounded-xl border border-input bg-background px-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground transition-all duration-150 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
            error && 'border-destructive',
            className,
          )}
          {...props}
        />
        <div className="min-h-5 pt-1">
          {error && (
            <p className="text-[11px] font-medium text-destructive animate-in fade-in duration-150">
              {error}
            </p>
          )}
        </div>
      </div>
    );
  },
);

ContactInput.displayName = 'ContactInput';

export interface ContactTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const ContactTextarea = forwardRef<HTMLTextAreaElement, ContactTextareaProps>(
  ({ label, error, className, id, rows = 4, ...props }, ref) => {
    return (
      <div className="w-full">
        <label htmlFor={id} className="block text-xs sm:text-sm font-medium text-foreground mb-1.5">
          {label}
        </label>
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          className={cn(
            'w-full resize-none rounded-xl border border-input bg-background px-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground transition-all duration-150 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
            error && 'border-destructive',
            className,
          )}
          {...props}
        />
        <div className="min-h-5 pt-1">
          {error && (
            <p className="text-[11px] font-medium text-destructive animate-in fade-in duration-150">
              {error}
            </p>
          )}
        </div>
      </div>
    );
  },
);

ContactTextarea.displayName = 'ContactTextarea';
