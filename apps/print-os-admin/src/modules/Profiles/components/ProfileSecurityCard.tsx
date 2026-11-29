import { Key01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useZodForm } from '@/hooks/useZodForm';
import { authClient } from '@/lib/auth-client';
import { FormInput } from '@/shared';
import { type ChangePasswordValues, changePasswordSchema } from '../profile.schema';

const INITIAL_VALUES: ChangePasswordValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export function ProfileSecurityCard() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { values, errors, setFieldValue, handleBlur, validate, reset } =
    useZodForm<ChangePasswordValues>({
      schema: changePasswordSchema,
      initialValues: INITIAL_VALUES,
    });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const validation = validate();
    if (!validation.success) {
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword: validation.data.currentPassword,
        newPassword: validation.data.newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        const message = error.message ?? 'Unable to update password.';
        setServerError(message);
        toast.error(message);
        return;
      }

      reset();
      toast.success('Password updated and other sessions signed out');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update password.';
      setServerError(message);
      toast.error(message);
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <Card className="rounded-[20px] bg-white ring-1 ring-black/[0.07] dark:bg-[#0b0b0c] dark:ring-white/[0.07]">
      <CardHeader className="border-b border-border/60">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <HugeiconsIcon icon={Key01Icon} strokeWidth={2} className="size-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <CardTitle>Password &amp; Security</CardTitle>
            <CardDescription>
              Update your password. Other active sessions will be signed out.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <FormInput
              id="profile-current-password"
              label="Current Password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter current password"
              value={values.currentPassword}
              error={errors.currentPassword}
              disabled={isUpdating}
              onChange={(event) => setFieldValue('currentPassword', event.target.value)}
              onBlur={() => handleBlur('currentPassword')}
            />

            <FormInput
              id="profile-new-password"
              label="New Password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={values.newPassword}
              error={errors.newPassword}
              disabled={isUpdating}
              onChange={(event) => setFieldValue('newPassword', event.target.value)}
              onBlur={() => handleBlur('newPassword')}
            />

            <FormInput
              id="profile-confirm-password"
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
              value={values.confirmPassword}
              error={errors.confirmPassword}
              disabled={isUpdating}
              onChange={(event) => setFieldValue('confirmPassword', event.target.value)}
              onBlur={() => handleBlur('confirmPassword')}
            />
          </div>

          {serverError ? (
            <p role="alert" className="text-xs text-destructive">
              {serverError}
            </p>
          ) : null}
        </CardContent>

        <CardFooter className="justify-end border-t border-border/60">
          <Button type="submit" disabled={isUpdating}>
            {isUpdating ? 'Updating...' : 'Update Password'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
