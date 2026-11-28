'use client';

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface ContactInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const ContactInput = forwardRef<HTMLInputElement, ContactInputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    return (
      <div className="w-full">
        <label
          htmlFor={id}
          className="block text-xs sm:text-sm font-medium text-neutral-300 mb-1.5"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full rounded-xl border border-neutral-800 bg-neutral-950/80 px-4 py-3 text-xs sm:text-sm text-white placeholder:text-neutral-500 shadow-inner transition-all duration-150 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 autofill:shadow-[inset_0_0_0px_1000px_#0a0a0a] autofill:[-webkit-text-fill-color:#ffffff]',
            error && 'border-red-500/80',
            className,
          )}
          {...props}
        />
        <div className="min-h-5 pt-1">
          {error && (
            <p className="text-[11px] font-medium text-red-400 animate-in fade-in duration-150">
              {error}
            </p>
          )}
        </div>
      </div>
    );
  },
);

ContactInput.displayName = 'ContactInput';

export interface ContactTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const ContactTextarea = forwardRef<HTMLTextAreaElement, ContactTextareaProps>(
  ({ label, error, className, id, rows = 4, ...props }, ref) => {
    return (
      <div className="w-full">
        <label
          htmlFor={id}
          className="block text-xs sm:text-sm font-medium text-neutral-300 mb-1.5"
        >
          {label}
        </label>
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          className={cn(
            'w-full resize-none rounded-xl border border-neutral-800 bg-neutral-950/80 px-4 py-3 text-xs sm:text-sm text-white placeholder:text-neutral-500 shadow-inner transition-all duration-150 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 autofill:shadow-[inset_0_0_0px_1000px_#0a0a0a] autofill:[-webkit-text-fill-color:#ffffff]',
            error && 'border-red-500/80',
            className,
          )}
          {...props}
        />
        <div className="min-h-5 pt-1">
          {error && (
            <p className="text-[11px] font-medium text-red-400 animate-in fade-in duration-150">
              {error}
            </p>
          )}
        </div>
      </div>
    );
  },
);

ContactTextarea.displayName = 'ContactTextarea';

export default ContactInput;
