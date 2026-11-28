import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Heading } from '@/shared';

interface TrashBlogsHeaderProps {
  totalCount?: number;
  search: string;
  onSearchChange: (value: string) => void;
}

export function TrashBlogsHeader({ totalCount, search, onSearchChange }: TrashBlogsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <Heading
        title="Trash"
        description="Restore soft-deleted articles or permanently remove them."
        badge={
          typeof totalCount === 'number'
            ? `${totalCount} ${totalCount === 1 ? 'post' : 'posts'}`
            : undefined
        }
      />

      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search trashed posts..."
          aria-label="Search trashed posts"
          className="h-9 rounded-xl border-border/70 bg-card/60 pl-9 shadow-none"
        />
      </div>
    </div>
  );
}
