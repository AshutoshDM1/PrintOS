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

  return <Outlet />;
}
