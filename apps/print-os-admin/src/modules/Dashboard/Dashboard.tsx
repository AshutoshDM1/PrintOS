import { Outlet, useLocation, useParams } from 'react-router';
import { ThemeToggleBtn } from '@/components/elite-ui/theme-toggle-btn';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useCustomerDetailQuery } from '@/modules/Customers/hooks/useCustomers';
import { Breadcrumb, type BreadcrumbItemConfig } from '@/shared';
import { DashboardSidebar } from './components/DashboardSidebar';

function getBreadcrumbItems(pathname: string, customerName?: string): BreadcrumbItemConfig[] {
  if (pathname === '/dashboard') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Overview' }];
  }
  if (pathname === '/dashboard/customers') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Customers' }];
  }
  if (pathname.startsWith('/dashboard/customers/')) {
    return [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Customers', to: '/dashboard/customers' },
      { label: customerName || 'Customer Details' },
    ];
  }
  if (pathname === '/dashboard/profiles') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Profiles' }];
  }
  return [{ label: 'Dashboard', to: '/dashboard' }];
}

export function Dashboard() {
  const { pathname } = useLocation();
  const { id } = useParams<{ id?: string }>();
  const isCustomerDetailRoute = pathname.startsWith('/dashboard/customers/') && Boolean(id);
  const { data: customer } = useCustomerDetailQuery(isCustomerDetailRoute ? (id ?? '') : '');

  const breadcrumbItems = getBreadcrumbItems(pathname, customer?.fullName);

  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 h-4" />
          <Breadcrumb items={breadcrumbItems} className="min-w-0 truncate" />
          <div className="ml-auto">
            <ThemeToggleBtn />
          </div>
        </header>
        <div className="min-w-0 flex-1 p-3 md:p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
