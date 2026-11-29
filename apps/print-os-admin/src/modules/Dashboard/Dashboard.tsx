import { Outlet, useLocation, useParams } from 'react-router';
import { ThemeToggleBtn } from '@/components/elite-ui/theme-toggle-btn';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useAdminProductDetailQuery } from '@/modules/Catalog/hooks/useAdminCatalog';
import { useCustomerDetailQuery } from '@/modules/Customers/hooks/useCustomers';
import { Breadcrumb, type BreadcrumbItemConfig } from '@/shared';
import { DashboardSidebar } from './components/DashboardSidebar';

function getBreadcrumbItems(
  pathname: string,
  options?: { customerName?: string; productName?: string },
): BreadcrumbItemConfig[] {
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
      { label: options?.customerName || 'Customer Details' },
    ];
  }
  if (pathname === '/dashboard/drafts') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Drafts' }];
  }
  if (pathname === '/dashboard/orders') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Orders' }];
  }
  if (pathname === '/dashboard/catalog') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Catalog' }];
  }
  if (pathname.startsWith('/dashboard/catalog/products/')) {
    return [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Catalog', to: '/dashboard/catalog' },
      { label: options?.productName || 'Product Editor' },
    ];
  }
  if (pathname === '/dashboard/archive') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Archive' }];
  }
  if (pathname === '/dashboard/notifications') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Notifications' }];
  }
  if (pathname === '/dashboard/users') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Users' }];
  }
  if (pathname === '/dashboard/profiles') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Profiles' }];
  }
  return [{ label: 'Dashboard', to: '/dashboard' }];
}

export function Dashboard() {
  const { pathname } = useLocation();
  const { id, productId } = useParams<{ id?: string; productId?: string }>();
  const isCustomerDetailRoute = pathname.startsWith('/dashboard/customers/') && Boolean(id);
  const isProductDetailRoute =
    pathname.startsWith('/dashboard/catalog/products/') && Boolean(productId);

  const { data: customer } = useCustomerDetailQuery(isCustomerDetailRoute ? (id ?? '') : '');
  const { data: productDetail } = useAdminProductDetailQuery(
    isProductDetailRoute ? (productId ?? '') : '',
  );

  const breadcrumbItems = getBreadcrumbItems(pathname, {
    customerName: customer?.fullName,
    productName: productDetail?.product.name,
  });

  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 my-auto h-4" />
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
