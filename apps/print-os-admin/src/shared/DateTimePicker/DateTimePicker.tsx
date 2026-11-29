import { Clock } from 'lucide-react';
import { TimeScrubber } from '@/components/bencho-ui/TimeScrubber/TimeScrubber';
import { Calendar } from '@/components/easy-ui/calendar';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export interface TimeParts {
  hour: string;
  minute: string;
  period: 'AM' | 'PM';
}

export interface DateTimePickerProps {
  date: Date | undefined;
  time: TimeParts;
  minDate?: Date;
  dateLabel?: string;
  timeLabel?: string;
  onDateChange: (date: Date | undefined) => void;
  onTimeChange: (time: TimeParts) => void;
}

function timePartsToMinutes(time: TimeParts): number {
  const h12 = Number(time.hour) || 12;
  const m = Number(time.minute) || 0;
  const h24 = time.period === 'AM' ? (h12 === 12 ? 0 : h12) : h12 === 12 ? 12 : h12 + 12;
  return h24 * 60 + m;
}

function minutesToTimeParts(totalMinutes: number): TimeParts {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period: 'AM' | 'PM' = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 || 12;
  return {
    hour: String(h12).padStart(2, '0'),
    minute: String(m).padStart(2, '0'),
    period,
  };
}

export function DateTimePicker({
  date,
  time,
  minDate,
  dateLabel = 'Publish Date',
  timeLabel = 'Publish Time',
  onDateChange,
  onTimeChange,
}: DateTimePickerProps) {
  const formattedTime = `${time.hour}:${time.minute} ${time.period}`;
  const startMinutes = timePartsToMinutes(time);

  return (
    <div className="space-y-4">
      <Field className="gap-1.5">
        <FieldLabel>{dateLabel}</FieldLabel>
        <div className="mx-auto max-w-xs">
          <Calendar
            mode="single"
            value={date ?? null}
            onChange={(nextDate) => onDateChange(nextDate ?? undefined)}
            minDate={minDate}
          />
        </div>
      </Field>

      <Field className="gap-1.5">
        <FieldLabel>{timeLabel}</FieldLabel>
        <Popover>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="h-10 w-full justify-between rounded-xl border-input bg-background px-3 font-normal text-foreground shadow-none hover:bg-muted/40"
              />
            }
          >
            <span className="tabular-nums">{formattedTime}</span>
            <Clock className="size-4 text-muted-foreground" />
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="center"
            className="w-auto border-0 bg-transparent p-0 shadow-none"
          >
            <TimeScrubber
              start={startMinutes}
              step="5"
              format="12h"
              onChange={(minutes) => onTimeChange(minutesToTimeParts(minutes))}
            />
          </PopoverContent>
        </Popover>
      </Field>
    </div>
  );
}
