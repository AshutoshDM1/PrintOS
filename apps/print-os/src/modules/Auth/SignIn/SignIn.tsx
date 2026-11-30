'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useZodForm } from '@/hooks/useZodForm';
import { getSupabaseClient } from '@/lib/supabase';
import { FormInput } from '@/shared';
import { GoogleIcon } from '@/shared/Icons/Icons';
import { type SignInValues, signInSchema } from '../components/auth.schema';

const INITIAL_VALUES: SignInValues = {
  email: 'customer@printos.demo',
  password: 'PrintOS@1234',
};

export function SignIn() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { values, errors, setFieldValue, handleBlur, validate } = useZodForm({
    schema: signInSchema,
    initialValues: INITIAL_VALUES,
  });

  const isBusy = isEmailLoading || isGoogleLoading;

  async function handleEmailSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const validation = validate();
    if (!validation.success) {
      return;
    }

    setIsEmailLoading(true);
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: validation.data.email,
        password: validation.data.password,
      });

      if (error) {
        setFormError(error.message ?? 'Unable to sign in with email and password.');
        return;
      }

      if (data.session?.access_token && typeof window !== 'undefined') {
        window.localStorage.setItem('printos_access_token', data.session.access_token);
      }

      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setIsEmailLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setFormError(null);
    setIsGoogleLoading(true);

    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${redirectTo}`,
        },
      });

      if (error) {
        setFormError(error.message ?? 'Unable to sign in with Google.');
        setIsGoogleLoading(false);
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in with Google.');
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground">
          Sign In
        </h1>
        <p className="text-sm text-muted-foreground">Sign in to your PrintOS account.</p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        disabled={isBusy}
        onClick={handleGoogleSignIn}
      >
        <GoogleIcon />
        <span>{isGoogleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
      </Button>

      <div className="relative flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Or
        </span>
        <Separator className="flex-1" />
      </div>

      <form noValidate onSubmit={handleEmailSignIn} className="space-y-4">
        <FormInput
          id="signin-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          error={errors.email}
          disabled={isBusy}
          onChange={(event) => setFieldValue('email', event.target.value)}
          onBlur={() => handleBlur('email')}
        />

        <FormInput
          id="signin-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={values.password}
          error={errors.password}
          disabled={isBusy}
          onChange={(event) => setFieldValue('password', event.target.value)}
          onBlur={() => handleBlur('password')}
        />

        {formError ? (
          <p role="alert" className="text-xs text-destructive">
            {formError}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
          {isEmailLoading ? 'Signing in...' : 'Sign In with Email'}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href={
            redirectTo !== '/' ? `/sign-up?redirect=${encodeURIComponent(redirectTo)}` : '/sign-up'
          }
          className="font-medium text-foreground underline underline-offset-4"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default SignIn;
