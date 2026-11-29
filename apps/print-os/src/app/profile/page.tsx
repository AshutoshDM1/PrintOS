import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/Auth/components/RequireAuth';
import { ProfilePage } from '@/modules/Profile';

export const metadata: Metadata = {
  title: 'My Profile',
  description: 'Manage your PrintOS account details, company info, and saved delivery addresses.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfileRoute() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl py-20 h-72 rounded-3xl bg-muted" />}>
      <RequireAuth>
        <ProfilePage />
      </RequireAuth>
    </Suspense>
  );
}
