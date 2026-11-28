import type * as React from 'react';
import { Link } from 'react-router';
import { type BreadcrumbItem, Breadcrumb as UIBreadcrumb } from '@/components/ui/breadcrumb';

export interface BreadcrumbItemConfig {
  label: string;
  to?: string;
  icon?: React.ReactNode;
}

export interface BreadcrumbProps {
  items: BreadcrumbItemConfig[];
  separator?: 'chevron' | 'slash';
  maxItems?: number;
  className?: string;
}

function RouterBreadcrumbLink({
  href,
  ...props
}: Omit<React.ComponentProps<typeof Link>, 'to'> & { href?: string }) {
  return <Link to={href ?? '#'} {...props} />;
}

export function Breadcrumb({
  items,
  separator = 'slash',
  maxItems = 4,
  className,
}: BreadcrumbProps) {
  if (items.length === 0) {
    return null;
  }

  const mappedItems: BreadcrumbItem[] = items.map((item) => ({
    label: item.label,
    href: item.to,
    icon: item.icon,
  }));

  return (
    <UIBreadcrumb
      items={mappedItems}
      separator={separator}
      maxItems={maxItems}
      as={RouterBreadcrumbLink}
      className={className}
    />
  );
}
