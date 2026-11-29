import { cn } from 'cn';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { FormInputProps } from '../FormInput/FormInput';

/**
 * Validated form input with visible border and focus ring styling.
 */
export function RingFormInput({
  id,
  label,
  error,
  description,
  className,
  ...props
}: FormInputProps) {
  const errorId = `${id}-error`;

  return (
    <Field data-invalid={error ? 'true' : undefined} className="gap-1.5">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'h-10 border border-input focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/30 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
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
