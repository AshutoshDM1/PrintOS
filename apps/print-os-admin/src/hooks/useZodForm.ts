import { useCallback, useRef, useState } from 'react';
import type { z } from 'zod';

export type FieldErrors<TValues extends Record<string, unknown>> = Partial<
  Record<keyof TValues, string>
>;

interface UseZodFormOptions<TValues extends Record<string, unknown>> {
  schema: z.ZodType<TValues>;
  initialValues: TValues;
}

function mapZodIssues<TValues extends Record<string, unknown>>(
  issues: z.core.$ZodIssue[],
): FieldErrors<TValues> {
  const nextErrors: FieldErrors<TValues> = {};
  for (const issue of issues) {
    const field = issue.path[0] as keyof TValues | undefined;
    if (field && !nextErrors[field]) {
      nextErrors[field] = issue.message;
    }
  }
  return nextErrors;
}

/**
 * Lightweight form state and per-field Zod validation hook.
 */
export function useZodForm<TValues extends Record<string, unknown>>({
  schema,
  initialValues,
}: UseZodFormOptions<TValues>) {
  const [values, setValues] = useState<TValues>(initialValues);
  const valuesRef = useRef<TValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors<TValues>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof TValues, boolean>>>({});

  const validateSingleField = useCallback(
    (field: keyof TValues, candidateValues: TValues) => {
      const result = schema.safeParse(candidateValues);
      if (result.success) {
        setErrors((prev) => {
          if (!prev[field]) return prev;
          const next = { ...prev };
          delete next[field];
          return next;
        });
        return;
      }

      const mapped = mapZodIssues<TValues>(result.error.issues);
      setErrors((prev) => {
        const message = mapped[field];
        if (!message) {
          if (!prev[field]) return prev;
          const next = { ...prev };
          delete next[field];
          return next;
        }
        return { ...prev, [field]: message };
      });
    },
    [schema],
  );

  const setFieldValue = useCallback(
    <K extends keyof TValues>(field: K, value: TValues[K]) => {
      const nextValues = { ...valuesRef.current, [field]: value };
      valuesRef.current = nextValues;
      setValues(nextValues);
      if (touched[field] || errors[field]) {
        validateSingleField(field, nextValues);
      }
    },
    [errors, touched, validateSingleField],
  );

  const handleBlur = useCallback(
    (field: keyof TValues) => {
      setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
      validateSingleField(field, valuesRef.current);
    },
    [validateSingleField],
  );

  const validate = useCallback(():
    { success: true; data: TValues } | { success: false; errors: FieldErrors<TValues> } => {
    const current = valuesRef.current;
    const result = schema.safeParse(current);
    if (result.success) {
      setErrors({});
      return { success: true, data: result.data };
    }

    const mapped = mapZodIssues<TValues>(result.error.issues);
    setErrors(mapped);
    const allTouched: Partial<Record<keyof TValues, boolean>> = {};
    for (const key of Object.keys(current) as Array<keyof TValues>) {
      allTouched[key] = true;
    }
    setTouched(allTouched);
    return { success: false, errors: mapped };
  }, [schema]);

  const reset = useCallback(() => {
    valuesRef.current = initialValues;
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    setFieldValue,
    handleBlur,
    validate,
    reset,
  };
}
