import { Outlet } from 'react-router';

export function AuthLayout() {
  return (
    <main className="grid min-h-svh bg-background text-foreground lg:grid-cols-3">
      <div className="relative hidden min-h-svh overflow-hidden border-r border-border lg:block">
        <img
          src="/background/auth-cover.webp"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      </div>

      <section className="flex min-h-svh flex-col items-center justify-center px-6 py-12 sm:px-10 lg:col-span-2">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </section>
    </main>
  );
}
