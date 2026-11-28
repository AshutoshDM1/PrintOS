// oxlint-disable react/purity react/set-state-in-effect
import { type FormEvent, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { BlogDTO } from '@/modules/Blogs/types/blog.types';
import { DateTimePicker, type TimeParts } from '@/shared';

interface ScheduleBlogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draftBlogs: BlogDTO[];
  targetBlog?: BlogDTO | null;
  isSubmitting: boolean;
  onSchedule: (payload: { id: string; scheduledAt: string }) => Promise<unknown>;
}

function getInitialDateTime(isoDate?: string | null): {
  date: Date;
  time: TimeParts;
} {
  const base = isoDate ? new Date(isoDate) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  const valid = Number.isNaN(base.getTime()) ? new Date(Date.now() + 24 * 60 * 60 * 1000) : base;

  const hours24 = valid.getHours();
  const period: 'AM' | 'PM' = hours24 >= 12 ? 'PM' : 'AM';
  const hour12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

  return {
    date: valid,
    time: {
      hour: String(hour12).padStart(2, '0'),
      minute: String(valid.getMinutes()).padStart(2, '0'),
      period,
    },
  };
}

export function ScheduleBlogDialog({
  open,
  onOpenChange,
  draftBlogs,
  targetBlog,
  isSubmitting,
  onSchedule,
}: ScheduleBlogDialogProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState<TimeParts>({ hour: '09', minute: '00', period: 'AM' });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      const initial = getInitialDateTime(targetBlog?.scheduledAt);
      setSelectedIds(targetBlog ? [targetBlog.id] : []);
      setSelectedDate(initial.date);
      setTime(initial.time);
      setError(null);
    }
  }, [open, targetBlog]);

  function toggleDraft(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    if (error) setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const idsToSchedule = targetBlog ? [targetBlog.id] : selectedIds;
    if (idsToSchedule.length === 0) {
      setError('Select at least one blog post to schedule.');
      return;
    }
    if (!selectedDate) {
      setError('Choose a publish date from the calendar.');
      return;
    }

    const parsedHour = Number(time.hour);
    const parsedMinute = Number(time.minute);
    let hours24 = parsedHour % 12;
    if (time.period === 'PM') {
      hours24 += 12;
    }

    const scheduled = new Date(selectedDate);
    scheduled.setHours(hours24, parsedMinute, 0, 0);
    const scheduledIso = scheduled.toISOString();

    setError(null);
    await Promise.all(idsToSchedule.map((id) => onSchedule({ id, scheduledAt: scheduledIso })));
    onOpenChange(false);
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const selectedDrafts = draftBlogs.filter((blog) => selectedIds.includes(blog.id));
  const selectionSummary =
    selectedDrafts.length === 0
      ? 'Select draft posts'
      : selectedDrafts.length === 1
        ? selectedDrafts[0].title
        : `${selectedDrafts.length} drafts selected (${selectedDrafts.map((b) => b.title).join(', ')})`;

  const allSelected = draftBlogs.length > 0 && selectedIds.length === draftBlogs.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border-border/80 sm:max-w-md">
        <DialogHeader className="pb-2">
          <DialogTitle className="font-heading text-lg font-medium">
            {targetBlog ? 'Reschedule Blog Post' : 'Schedule Blog Post'}
          </DialogTitle>
          <DialogDescription>
            Choose the date and time this article should be queued for publishing.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="min-w-0 space-y-4">
          {targetBlog ? (
            <div className="min-w-0 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-2.5">
              <p className="text-xs text-muted-foreground">Article</p>
              <p className="truncate text-sm font-medium text-foreground">{targetBlog.title}</p>
            </div>
          ) : (
            <Field className="min-w-0 gap-1.5">
              <FieldLabel htmlFor="schedule-blog-select">Draft Articles</FieldLabel>
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      id="schedule-blog-select"
                      type="button"
                      variant="outline"
                      disabled={draftBlogs.length === 0}
                      className="h-10 w-full min-w-0 max-w-full justify-between overflow-hidden rounded-xl border-input bg-background px-3 font-normal shadow-none hover:bg-muted/40"
                    />
                  }
                >
                  <span className="min-w-0 flex-1 truncate text-left">
                    {draftBlogs.length === 0 ? 'No draft posts available' : selectionSummary}
                  </span>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-80 rounded-2xl p-2 sm:w-96">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-xs text-muted-foreground">
                      {selectedIds.length} of {draftBlogs.length} selected
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setSelectedIds(allSelected ? [] : draftBlogs.map((blog) => blog.id))
                      }
                      className="h-7 rounded-lg px-2 text-xs"
                    >
                      {allSelected ? 'Clear' : 'Select all'}
                    </Button>
                  </div>
                  <ScrollArea className="max-h-56">
                    <div className="space-y-1 p-1">
                      {draftBlogs.map((blog) => {
                        const checked = selectedIds.includes(blog.id);
                        return (
                          <label
                            key={blog.id}
                            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors hover:bg-muted/60"
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggleDraft(blog.id)}
                            />
                            <span className="min-w-0 flex-1 truncate font-medium text-foreground">
                              {blog.title}
                            </span>
                            <span className="shrink-0 text-xs text-muted-foreground">
                              {blog.category}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            </Field>
          )}

          <DateTimePicker
            date={selectedDate}
            time={time}
            minDate={todayStart}
            onDateChange={(nextDate) => {
              setSelectedDate(nextDate);
              if (error) setError(null);
            }}
            onTimeChange={(nextTime) => {
              setTime(nextTime);
              if (error) setError(null);
            }}
          />

          {error ? <FieldError className="text-xs">{error}</FieldError> : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting ||
                (!targetBlog && (draftBlogs.length === 0 || selectedIds.length === 0))
              }
              className="rounded-xl"
            >
              {isSubmitting
                ? 'Saving...'
                : !targetBlog && selectedIds.length > 1
                  ? `Schedule (${selectedIds.length})`
                  : 'Save Schedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
