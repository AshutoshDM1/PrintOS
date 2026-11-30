import { Outlet } from 'react-router';

export function AuthLayout() {
  return (
    <main className="grid min-h-svh bg-background text-foreground lg:grid-cols-12">
      <div className="lg:col-span-4 relative bg-white hidden min-h-svh overflow-hidden border-r border-border lg:block">
        <img
          src="/background/auth-cover.webp"
          alt=""
          className="absolute inset-0 size-full object-cover py-10"
        />
      </div>

      <section className="flex min-h-svh flex-col items-center justify-center px-6 py-12 sm:px-10 lg:col-span-8">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </section>
    </main>
  );
}
