import { CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Heading } from '@/shared';

interface ScheduledBlogsHeaderProps {
  totalCount?: number;
  onScheduleClick: () => void;
}

export function ScheduledBlogsHeader({ totalCount, onScheduleClick }: ScheduledBlogsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <Heading
        title="Scheduled & Queue"
        description="Manage upcoming blog posts queued for publication."
        badge={typeof totalCount === 'number' ? `${totalCount} queued` : undefined}
      />

      <Button
        onClick={onScheduleClick}
        className="h-9 gap-1.5 self-start rounded-xl px-4 shadow-xs transition-all active:scale-[0.98] sm:self-auto"
      >
        <CalendarClock className="size-4" />
        Schedule Post
      </Button>
    </div>
  );
}
