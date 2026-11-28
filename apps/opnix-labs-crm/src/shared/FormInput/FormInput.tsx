import { cn } from 'cn';
import type * as React from 'react';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export interface FormInputProps extends React.ComponentProps<typeof Input> {
  id: string;
  label: string;
  error?: string;
  description?: string;
}

/**
 * Reusable validated input pairing Field, FieldLabel, Input, and FieldError.
 */
export function FormInput({ id, label, error, description, className, ...props }: FormInputProps) {
  const errorId = `${id}-error`;

  return (
    <Field data-invalid={error ? 'true' : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'h-10 border-0 ring-0 focus-visible:border-0 focus-visible:ring-0 aria-invalid:border-0 aria-invalid:ring-0 dark:aria-invalid:border-0 dark:aria-invalid:ring-0',
          className,
        )}
        {...props}
      />
      {description && !error ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? (
        <FieldError id={errorId} className="text-xs">
          {error}
        </FieldError>
      ) : null}
    </Field>
  );
}
