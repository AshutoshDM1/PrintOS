import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthLayout } from '@/modules/Auth/components/AuthLayout';
import { SignIn } from '@/modules/Auth/SignIn/SignIn';
import { PageLoader } from '@/shared';

export const metadata: Metadata = {
  title: 'Sign In',
  description:
    'Sign in to your PrintOS account to upload artwork, approve proofs, and track orders.',
};

export default function SignInPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<PageLoader />}>
        <SignIn />
      </Suspense>
    </AuthLayout>
  );
}
