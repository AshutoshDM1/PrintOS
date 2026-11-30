import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/Auth/components/RequireAuth';
import { SavedDesignsPage } from '@/modules/Designs/SavedDesignsPage';

export const metadata: Metadata = {
  title: 'Saved Designs',
  description: 'Manage your reusable print designs and open them in the PrintOS Design Studio.',
};

export default function DesignsPage() {
  return (
    <Suspense fallback={null}>
      <RequireAuth>
        <SavedDesignsPage />
      </RequireAuth>
    </Suspense>
  );
}
