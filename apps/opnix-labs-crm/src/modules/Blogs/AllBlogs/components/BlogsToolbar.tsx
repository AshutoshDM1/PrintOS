import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface BlogsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
}

export function BlogsToolbar({ search, onSearchChange }: BlogsToolbarProps) {
  return (
    <div className="relative w-full sm:max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search by title, slug, or summary..."
        aria-label="Search blogs"
        className="h-11 rounded-xl border-border/70 bg-card/60 pl-9 shadow-none"
      />
    </div>
  );
}
