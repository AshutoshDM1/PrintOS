import { DashboardSquare01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link } from 'react-router';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { authClient } from '@/lib/auth-client';
import { SidebarNavMain } from './SidebarNavMain';
import { SidebarNavUser } from './SidebarNavUser';
import {
  CRM_NAV_ITEMS,
  DEFAULT_AVATAR_URL,
  DEFAULT_SIDEBAR_USER,
  getUserInitials,
  type SidebarUser,
} from './sidebar-config';

export function DashboardSidebar() {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const activeUser: SidebarUser = user
    ? {
        name: user.name,
        email: user.email,
        avatar: user.image || DEFAULT_AVATAR_URL,
        initials: getUserInitials(user.name),
      }
    : DEFAULT_SIDEBAR_USER;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="OpnixLabs CRM" render={<Link to="/dashboard" />}>
              <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-sidebar-primary-foreground">
                <HugeiconsIcon icon={DashboardSquare01Icon} strokeWidth={2} className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight mt-1 ml-1">
                <span className="truncate font-heading font-semibold">OpnixLabs</span>
                <span className="truncate text-xs text-muted-foreground">Workspace</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarNavMain items={CRM_NAV_ITEMS} />
      </SidebarContent>

      <SidebarFooter>
        <SidebarNavUser user={activeUser} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
