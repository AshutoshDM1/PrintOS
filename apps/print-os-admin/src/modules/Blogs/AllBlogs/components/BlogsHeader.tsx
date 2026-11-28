import { Plus } from 'lucide-react';
import { AnimatedTabs, type TabItem } from '@/components/easy-ui/animated-tabs';
import { Button } from '@/components/ui/button';
import { Heading } from '@/shared';
import { BLOG_STATUS_OPTIONS, type BlogStatus } from '../../types/blog.types';
import { BlogsToolbar } from './BlogsToolbar';

interface BlogsHeaderProps {
  totalCount?: number;
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: BlogStatus | 'all';
  onStatusFilterChange: (status: BlogStatus | 'all') => void;
  onCreateClick: () => void;
}

const FILTER_TABS: TabItem[] = [
  { id: 'all', label: 'All' },
  ...BLOG_STATUS_OPTIONS.map((option) => ({
    id: option.value,
    label: option.label,
  })),
];

export function BlogsHeader({
  totalCount,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onCreateClick,
}: BlogsHeaderProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Heading
          title="Blogs"
          description="Draft, publish, and maintain Opnix Labs articles in Markdown."
          badge={
            typeof totalCount === 'number'
              ? `${totalCount} ${totalCount === 1 ? 'post' : 'posts'}`
              : undefined
          }
        />

        <Button
          onClick={onCreateClick}
          className="h-9 gap-1.5 self-start rounded-xl px-4 shadow-xs transition-all active:scale-[0.98] sm:self-auto"
        >
          <Plus className="size-4" />
          New Blog
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <AnimatedTabs
          tabs={FILTER_TABS}
          activeTab={statusFilter}
          onChange={(tabId) => onStatusFilterChange(tabId as BlogStatus | 'all')}
          renderContent={false}
          layoutId="blogs-status-tabs"
          variant="default"
        />

        <BlogsToolbar search={search} onSearchChange={onSearchChange} />
      </div>
    </div>
  );
}
