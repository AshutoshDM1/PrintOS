import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthLayout } from '@/modules/Auth/components/AuthLayout';
import { SignIn } from '@/modules/Auth/SignIn/SignIn';

export const metadata: Metadata = {
  title: 'Sign In',
  description:
    'Sign in to your PrintOS account to upload artwork, approve proofs, and track orders.',
};

export default function SignInPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-muted" />}>
        <SignIn />
      </Suspense>
    </AuthLayout>
  );
}
