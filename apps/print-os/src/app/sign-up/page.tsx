import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthLayout } from '@/modules/Auth/components/AuthLayout';
import { SignUp } from '@/modules/Auth/SignUp/SignUp';
import { PageLoader } from '@/shared';

export const metadata: Metadata = {
  title: 'Sign Up',
  description: 'Create a PrintOS account to order custom printed products.',
};

export default function SignUpPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<PageLoader />}>
        <SignUp />
      </Suspense>
    </AuthLayout>
  );
}
