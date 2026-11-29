import type { InputHTMLAttributes } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

export function FormInput({ id, label, error, className, ...props }: FormInputProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs sm:text-sm font-medium text-foreground">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        className={cn(error && 'border-destructive focus-visible:ring-destructive/30', className)}
        {...props}
      />
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default FormInput;
