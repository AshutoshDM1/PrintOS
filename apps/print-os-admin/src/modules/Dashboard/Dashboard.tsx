import { Outlet, useLocation, useParams } from 'react-router';
import { ThemeToggleBtn } from '@/components/elite-ui/theme-toggle-btn';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useBlogQuery } from '@/modules/Blogs/SingleBlog/hooks/useSingleBlog';
import { Breadcrumb, type BreadcrumbItemConfig } from '@/shared';
import { DashboardSidebar } from './components/DashboardSidebar';

function getBreadcrumbItems(pathname: string, blogTitle?: string): BreadcrumbItemConfig[] {
  if (pathname === '/dashboard') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Overview' }];
  }
  if (pathname === '/dashboard/blogs') {
    return [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Blogs' }];
  }
  if (pathname === '/dashboard/blogs/scheduled') {
    return [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Blogs', to: '/dashboard/blogs' },
      { label: 'Scheduled' },
    ];
  }
  if (pathname === '/dashboard/blogs/trash') {
    return [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Blogs', to: '/dashboard/blogs' },
      { label: 'Trash' },
    ];
  }
  if (pathname.startsWith('/dashboard/blogs/')) {
    return [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Blogs', to: '/dashboard/blogs' },
      { label: blogTitle || 'Blog Details' },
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
  const isSingleBlogRoute =
    pathname.startsWith('/dashboard/blogs/') &&
    pathname !== '/dashboard/blogs/scheduled' &&
    pathname !== '/dashboard/blogs/trash' &&
    Boolean(id);
  const { data: blog } = useBlogQuery(isSingleBlogRoute ? id : undefined);

  const breadcrumbItems = getBreadcrumbItems(pathname, blog?.title);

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
