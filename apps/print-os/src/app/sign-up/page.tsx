import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthLayout } from '@/modules/Auth/components/AuthLayout';
import { SignUp } from '@/modules/Auth/SignUp/SignUp';

export const metadata: Metadata = {
  title: 'Sign Up',
  description: 'Create a PrintOS account to order custom printed products.',
};

export default function SignUpPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-muted" />}>
        <SignUp />
      </Suspense>
    </AuthLayout>
  );
}
