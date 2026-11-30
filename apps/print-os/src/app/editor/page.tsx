import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/Auth/components/RequireAuth';
import { DesignEditorClient } from '@/modules/DesignEditor/DesignEditorClient';

export const metadata: Metadata = {
  title: 'Design Studio',
  description: 'Create and edit print-ready templates and custom artwork in your browser.',
};

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <RequireAuth>
        <DesignEditorClient />
      </RequireAuth>
    </Suspense>
  );
}
