import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, useLocation } from 'react-router';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { type NavMainItem, showComingSoonToast } from './sidebar-config';

function renderNavLink(url: string, title: string, comingSoon?: boolean) {
  if (comingSoon) {
    return (
      <Link
        to="#"
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => {
          event.preventDefault();
          showComingSoonToast(title);
        }}
      />
    );
  }

  return <Link to={url} onMouseDown={(event) => event.preventDefault()} />;
}

export function SidebarNavMain({ items }: { items: NavMainItem[] }) {
  const { pathname, search } = useLocation();
  const currentUrl = `${pathname}${search}`;

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Workspace</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const isActive = item.comingSoon
              ? false
              : item.exact
                ? pathname === item.url
                : pathname === item.url || pathname.startsWith(`${item.url}/`);

            const Icon = item.icon;

            if (!item.items?.length) {
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.title}
                    render={renderNavLink(item.url, item.title, item.comingSoon)}
                  >
                    <Icon size={18} weight="Filled" className="shrink-0" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            }

            return (
              <Collapsible key={item.title} defaultOpen className="group/collapsible">
                <SidebarMenuItem>
                  <CollapsibleTrigger
                    render={
                      <SidebarMenuButton
                        tooltip={item.title}
                        onClick={(event) => {
                          if (event.detail > 0) {
                            event.currentTarget.blur();
                          }
                        }}
                      />
                    }
                  >
                    <Icon size={18} weight="Filled" className="shrink-0" />
                    <span>{item.title}</span>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      strokeWidth={2}
                      className="ml-auto transition-transform duration-350 ease-[cubic-bezier(0.215,0.61,0.355,1)] group-data-open/collapsible:rotate-90"
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            isActive={!subItem.comingSoon && currentUrl === subItem.url}
                            render={renderNavLink(subItem.url, subItem.title, subItem.comingSoon)}
                          >
                            <span>{subItem.title}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
