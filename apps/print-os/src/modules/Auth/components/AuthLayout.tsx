import type { ReactNode } from 'react';
import Image from 'next/image';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh bg-background text-foreground lg:grid-cols-12">
      <div className="lg:col-span-4 relative hidden min-h-svh overflow-hidden border-r border-border lg:block">
        <Image
          src="/background/auth-cover.webp"
          alt="PrintOS authentication cover"
          fill
          priority
          className="object-cover py-10"
        />
      </div>

      <section className="flex min-h-svh flex-col items-center justify-center px-6 py-12 sm:px-10 lg:col-span-8">
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </main>
  );
}

export default AuthLayout;
