import { Navigate, Outlet, useLocation } from 'react-router';
import { Loader } from '@/components/easy-ui/loader';
import { authClient } from '@/lib/auth-client';

export function RequireAuth() {
  const { data: session, isPending } = authClient.useSession();
  const location = useLocation();

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader variant="arc" size={36} />
      </div>
    );
  }

  if (!session?.user || session.user.role === 'customer') {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (session.user.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-2xl border border-border bg-card p-6 text-center space-y-3 shadow-sm">
          <h1 className="font-heading text-xl font-medium text-foreground">
            Pending Admin Approval
          </h1>
          <p className="text-sm text-muted-foreground">
            Your staff account is signed in with read-only member status. Ask an administrator to
            grant admin access before using the CRM dashboard.
          </p>
          <button
            type="button"
            onClick={() => authClient.signOut()}
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
