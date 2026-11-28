import {
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Key01Icon,
  Mail01Icon,
  User02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/hooks/useZodForm';
import { authClient } from '@/lib/auth-client';
import { DEFAULT_AVATAR_URL, getUserInitials } from '@/modules/Dashboard/components/sidebar-config';
import { FormInput } from '@/shared';
import { GoogleIcon } from '@/shared/Icons/Icons';
import { type ProfileUpdateValues, profileUpdateSchema } from '../profile.schema';

export interface ProfileUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date | string;
}

interface ProfileDetailsCardProps {
  user: ProfileUser;
  hasGoogleAccount?: boolean;
  hasCredentialAccount?: boolean;
  onUpdated: () => Promise<void>;
}

export function ProfileDetailsCard({
  user,
  hasGoogleAccount = false,
  hasCredentialAccount = false,
  onUpdated,
}: ProfileDetailsCardProps) {
  const [isSaving, setIsSaving] = useState(false);

  const initialName = user.name;
  const initialImage = user.image ?? '';

  const { values, errors, setFieldValue, handleBlur, validate } = useZodForm<ProfileUpdateValues>({
    schema: profileUpdateSchema,
    initialValues: {
      name: initialName,
      image: initialImage,
    },
  });

  const isDirty = values.name.trim() !== initialName || values.image.trim() !== initialImage;
  const previewAvatar = values.image.trim() || DEFAULT_AVATAR_URL;
  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validate();
    if (!validation.success) {
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: validation.data.name,
        image: validation.data.image || DEFAULT_AVATAR_URL,
      });

      if (error) {
        toast.error(error.message ?? 'Unable to update profile');
        return;
      }

      await onUpdated();
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update profile');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card className="gap-0 rounded-[20px] bg-white py-0 ring-1 ring-black/[0.07] dark:bg-[#0b0b0c] dark:ring-white/[0.07]">
      <div className="grid lg:grid-cols-12">
        {/* Identity Preview Column */}
        <aside className="flex flex-col justify-between gap-6 border-b border-border/60 bg-muted/25 p-5 sm:p-6 lg:col-span-4 lg:border-r lg:border-b-0 dark:bg-white/[0.02]">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <Avatar className="size-20 shrink-0 ring-2 ring-border/70 ring-offset-2 ring-offset-background">
                <AvatarImage src={previewAvatar} alt={values.name || user.name} />
                <AvatarFallback className="text-lg font-medium">
                  {getUserInitials(values.name || user.name)}
                </AvatarFallback>
              </Avatar>

              <Badge
                variant={user.emailVerified ? 'default' : 'outline'}
                className="shrink-0 gap-1"
              >
                <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} className="size-3.5" />
                {user.emailVerified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>

            <div className="min-w-0 space-y-1">
              <h2 className="truncate font-heading text-lg font-semibold tracking-tight text-foreground">
                {values.name.trim() || user.name}
              </h2>
              <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground sm:text-sm">
                <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} className="size-3.5 shrink-0" />
                <span className="truncate">{user.email}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} className="size-3.5 shrink-0" />
              <span>Joined {memberSince}</span>
            </p>

            {hasGoogleAccount || hasCredentialAccount ? (
              <Badge variant="secondary" className="gap-1.5 text-[11px] font-medium">
                {hasGoogleAccount ? (
                  <>
                    <GoogleIcon className="size-3" />
                    <span>{hasCredentialAccount ? 'Google + Password' : 'Google Sign-In'}</span>
                  </>
                ) : (
                  <>
                    <HugeiconsIcon icon={Key01Icon} strokeWidth={2} className="size-3" />
                    <span>Email &amp; Password</span>
                  </>
                )}
              </Badge>
            ) : null}
          </div>
        </aside>

        {/* Editable Personal Info Form */}
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-8"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              <HugeiconsIcon icon={User02Icon} strokeWidth={2} className="size-3.5" />
              <span>Personal Information</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                id="profile-name"
                label="Full Name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                value={values.name}
                error={errors.name}
                disabled={isSaving}
                onChange={(event) => setFieldValue('name', event.target.value)}
                onBlur={() => handleBlur('name')}
              />

              <Field>
                <FieldLabel htmlFor="profile-email">Email Address</FieldLabel>
                <Input
                  id="profile-email"
                  type="email"
                  value={user.email}
                  disabled
                  readOnly
                  className="h-10 border-0 ring-0 focus-visible:border-0 focus-visible:ring-0"
                />
                <FieldDescription>
                  Primary sign-in email managed by authentication.
                </FieldDescription>
              </Field>
            </div>

            <FormInput
              id="profile-image"
              label="Avatar URL"
              type="url"
              placeholder={DEFAULT_AVATAR_URL}
              description="Leave empty to use the default workspace avatar."
              value={values.image}
              error={errors.image}
              disabled={isSaving}
              onChange={(event) => setFieldValue('image', event.target.value)}
              onBlur={() => handleBlur('image')}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <span className="text-xs text-muted-foreground">
              {isDirty ? 'You have unsaved profile changes.' : 'Profile details are up to date.'}
            </span>
            <Button type="submit" disabled={isSaving || !isDirty}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
