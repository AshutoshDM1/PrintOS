import type * as React from 'react';
import { BookOpen, Briefcase, Envelope, Users, Widget } from 'reicon-react';
import { toast } from 'sonner';

export type NavIconComponent = React.ComponentType<{
  size?: number;
  weight?: 'Outline' | 'Filled';
  className?: string;
}>;

export interface NavSubItem {
  title: string;
  url: string;
  comingSoon?: boolean;
}

export interface NavMainItem {
  title: string;
  url: string;
  icon: NavIconComponent;
  exact?: boolean;
  comingSoon?: boolean;
  items?: NavSubItem[];
}

export interface SidebarUser {
  name: string;
  email: string;
  avatar: string;
  initials: string;
}

export const DEFAULT_AVATAR_URL = '/avatar/face.webp';

export const DEFAULT_SIDEBAR_USER: SidebarUser = {
  name: 'Admin User',
  email: 'admin@printos.com',
  avatar: DEFAULT_AVATAR_URL,
  initials: 'AU',
};

export const CRM_NAV_ITEMS: NavMainItem[] = [
  {
    title: 'Overview',
    url: '/dashboard',
    icon: Widget,
    exact: true,
  },
  {
    title: 'Customers',
    url: '/dashboard/customers',
    icon: BookOpen,
    exact: false,
  },
  {
    title: 'Drafts',
    url: '/dashboard/drafts',
    icon: Briefcase,
    exact: false,
  },
  {
    title: 'Orders',
    url: '/dashboard/orders',
    icon: Envelope,
    exact: false,
  },
  {
    title: 'Catalog',
    url: '/dashboard/catalog',
    icon: Widget,
    exact: false,
  },
  {
    title: 'Archive',
    url: '/dashboard/archive',
    icon: Briefcase,
    exact: false,
  },
  {
    title: 'Notifications',
    url: '/dashboard/notifications',
    icon: Envelope,
    exact: false,
  },
  {
    title: 'Users',
    url: '/dashboard/users',
    icon: Users,
    exact: false,
  },
  {
    title: 'Profiles',
    url: '/dashboard/profiles',
    icon: Users,
  },
];

export function showComingSoonToast(label: string) {
  toast.info(`${label} — Coming soon`, {
    description: 'This module is currently under development.',
  });
}

export function getUserInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U'
  );
}
