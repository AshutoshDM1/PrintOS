import {
  CheckmarkBadge01Icon,
  Home01Icon,
  Logout01Icon,
  Notification01Icon,
  Settings01Icon,
  UnfoldMoreIcon,
  UserCircleIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { authClient } from '@/lib/auth-client';
import { DEFAULT_AVATAR_URL, type SidebarUser, showComingSoonToast } from './sidebar-config';

function UserIdentity({ user }: { user: SidebarUser }) {
  return (
    <>
      <Avatar>
        <AvatarImage src={user.avatar || DEFAULT_AVATAR_URL} alt={user.name} />
        <AvatarFallback>{user.initials}</AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{user.name}</span>
        <span className="truncate text-xs text-muted-foreground">{user.email}</span>
      </div>
    </>
  );
}

export function SidebarNavUser({ user }: { user: SidebarUser }) {
  const { isMobile } = useSidebar();
  const navigate = useNavigate();

  async function handleSignOut() {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error(error.message ?? 'Failed to sign out');
      return;
    }
    toast.success('Signed out');
    navigate('/');
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                tooltip={user.name}
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              />
            }
          >
            <UserIdentity user={user} />
            <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-xl"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1.5 py-1.5 text-left text-sm">
                  <UserIdentity user={user} />
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem render={<Link to="/dashboard/profiles" />}>
                <HugeiconsIcon icon={UserCircleIcon} strokeWidth={2} />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => showComingSoonToast('Account')}>
                <HugeiconsIcon icon={CheckmarkBadge01Icon} strokeWidth={2} />
                <span>Account</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => showComingSoonToast('Notifications')}>
                <HugeiconsIcon icon={Notification01Icon} strokeWidth={2} />
                <span>Notifications</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                render={
                  <Link
                    to="#"
                    onClick={(event) => {
                      event.preventDefault();
                      showComingSoonToast('Settings');
                    }}
                  />
                }
              >
                <HugeiconsIcon icon={Settings01Icon} strokeWidth={2} />
                <span>Settings</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem render={<Link to="/" />}>
                <HugeiconsIcon icon={Home01Icon} strokeWidth={2} />
                <span>Sign In Page</span>
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
