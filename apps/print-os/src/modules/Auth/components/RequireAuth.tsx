'use client';

import { type ReactNode, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export function RequireAuth({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading || isAuthenticated) return;
    const query = searchParams.toString();
    const currentUrl = query ? `${pathname}?${query}` : pathname;
    router.replace(`/sign-in?redirect=${encodeURIComponent(currentUrl)}`);
  }, [isAuthenticated, isLoading, pathname, router, searchParams]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center text-sm text-muted-foreground">
        Checking session...
      </div>
    );
  }

  return <>{children}</>;
}

export default RequireAuth;
