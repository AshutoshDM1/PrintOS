import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useZodForm } from '@/hooks/useZodForm';
import { supabase } from '@/lib/supabase';
import { DEFAULT_SIGNUP_AVATAR_URL, FormInput, type SignUpValues, signUpSchema } from '@/shared';
import { GoogleIcon } from '@/shared/Icons/Icons';

const INITIAL_VALUES: SignUpValues = {
  name: '',
  email: '',
  password: '',
};

export function SignUp() {
  const navigate = useNavigate();
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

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
      const { error } = await supabase.auth.signUp({
        email: validation.data.email,
        password: validation.data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            full_name: validation.data.name,
            avatar_url: DEFAULT_SIGNUP_AVATAR_URL,
            signup_source: 'crm',
            role: 'member',
          },
        },
      });

      if (error) {
        const message = error.message ?? 'Unable to create your account.';
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success('Account created successfully');
      navigate('/dashboard');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create account.';
      setFormError(message);
      toast.error(message);
    } finally {
      setIsEmailLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setFormError(null);
    setIsGoogleLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (error) {
        const message = error.message ?? 'Unable to continue with Google.';
        setFormError(message);
        toast.error(message);
        setIsGoogleLoading(false);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to continue with Google.';
      setFormError(message);
      toast.error(message);
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Create an Account
        </h1>
        <p className="text-sm text-muted-foreground">Create your PrintOS CRM workspace account.</p>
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
          placeholder="Alex Rivera"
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
          placeholder="Minimum 8 characters"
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
        <Link to="/" className="font-medium text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
