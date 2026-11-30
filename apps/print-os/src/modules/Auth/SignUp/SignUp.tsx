'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useZodForm } from '@/hooks/useZodForm';
import { getSupabaseClient } from '@/lib/supabase';
import { FormInput } from '@/shared';
import { GoogleIcon } from '@/shared/Icons/Icons';
import {
  DEFAULT_SIGNUP_AVATAR_URL,
  type SignUpValues,
  signUpSchema,
} from '../components/auth.schema';

const DEMO_CUSTOMER_EMAIL = 'customer@printos.demo';
const DEMO_CUSTOMER_PASSWORD = 'PrintOS@1234';

const INITIAL_VALUES: SignUpValues = {
  name: 'Demo Customer',
  email: DEMO_CUSTOMER_EMAIL,
  password: DEMO_CUSTOMER_PASSWORD,
};

export function SignUp() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [showDemoDialog, setShowDemoDialog] = useState(true);

  const { values, errors, setFieldValue, handleBlur, validate } = useZodForm({
    schema: signUpSchema,
    initialValues: INITIAL_VALUES,
  });

  const isBusy = isEmailLoading || isGoogleLoading;

  async function handleEmailSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const validation = validate();
    if (!validation.success) {
      return;
    }

    setIsEmailLoading(true);
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signUp({
        email: validation.data.email,
        password: validation.data.password,
        options: {
          emailRedirectTo: `${window.location.origin}${redirectTo}`,
          data: {
            full_name: validation.data.name,
            avatar_url: DEFAULT_SIGNUP_AVATAR_URL,
            signup_source: 'storefront',
            role: 'customer',
          },
        },
      });

      if (error) {
        setFormError(error.message ?? 'Unable to create your account.');
        return;
      }

      if (data.session?.access_token && typeof window !== 'undefined') {
        window.localStorage.setItem('printos_access_token', data.session.access_token);
        router.push(redirectTo);
        router.refresh();
        return;
      }

      setConfirmationSent(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create account.');
    } finally {
      setIsEmailLoading(false);
    }
  }

  async function handleGoogleSignUp() {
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
        setFormError(error.message ?? 'Unable to continue with Google.');
        setIsGoogleLoading(false);
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to continue with Google.');
      setIsGoogleLoading(false);
    }
  }

  if (confirmationSent) {
    return (
      <div className="space-y-4">
        <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground">
          Check your email
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          We sent a confirmation link to <span className="text-foreground">{values.email}</span>.
          Confirm your email, then sign in to continue your order.
        </p>
        <Button
          type="button"
          size="lg"
          className="w-full"
          onClick={() =>
            router.push(
              redirectTo !== '/'
                ? `/sign-in?redirect=${encodeURIComponent(redirectTo)}`
                : '/sign-in',
            )
          }
        >
          Go to Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground">
          Create an Account
        </h1>
        <p className="text-sm text-muted-foreground">
          Create your PrintOS account to order prints.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        disabled={isBusy}
        onClick={handleGoogleSignUp}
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

      <form noValidate onSubmit={handleEmailSignUp} className="space-y-4">
        <FormInput
          id="signup-name"
          label="Full Name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          value={values.name}
          error={errors.name}
          disabled={isBusy}
          onChange={(event) => setFieldValue('name', event.target.value)}
          onBlur={() => handleBlur('name')}
        />

        <FormInput
          id="signup-email"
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
          id="signup-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password (min. 8 characters)"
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
          {isEmailLoading ? 'Creating account...' : 'Create Account'}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href={
            redirectTo !== '/' ? `/sign-in?redirect=${encodeURIComponent(redirectTo)}` : '/sign-in'
          }
          className="font-medium text-foreground underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>

      <Dialog open={showDemoDialog} onOpenChange={setShowDemoDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading font-medium">
              Reviewer Demo Credentials
            </DialogTitle>
            <DialogDescription>
              Use the pre-filled customer account on Sign In to test ordering, proofing, and
              checkout immediately, or continue creating a new account.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-border bg-secondary/40 p-3.5 text-xs space-y-1">
            <p>
              <span className="text-muted-foreground">Customer Email:</span>{' '}
              <span className="font-medium text-foreground">{DEMO_CUSTOMER_EMAIL}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Password:</span>{' '}
              <span className="font-medium text-foreground">{DEMO_CUSTOMER_PASSWORD}</span>
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowDemoDialog(false)}>
              Continue Sign Up
            </Button>
            <Button
              type="button"
              onClick={() =>
                router.push(
                  redirectTo !== '/'
                    ? `/sign-in?redirect=${encodeURIComponent(redirectTo)}`
                    : '/sign-in',
                )
              }
            >
              Go to Sign In
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default SignUp;
