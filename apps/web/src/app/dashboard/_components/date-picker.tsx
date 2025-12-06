'use client';

import { addMonths, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';
import { parseAsIsoDate, useQueryState } from 'nuqs';
import type * as React from 'react';
import type { DateRange } from 'react-day-picker';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export function DatePicker({ className }: React.HTMLAttributes<HTMLDivElement>) {
  const [from, setFrom] = useQueryState('from', parseAsIsoDate.withDefault(new Date()));
  const [to, setTo] = useQueryState(
    'to',
    parseAsIsoDate.withDefault(addMonths(new Date(), 1)),
  );

  const handleDateSelect = (dateRange: DateRange | undefined) => {
    if (dateRange?.from) {
      setFrom(dateRange.from, { shallow: false });
    }
    if (dateRange?.to) {
      setTo(dateRange.to, { shallow: false });
    }
  };

  // Since from and to always have default values, we can safely format them
  const displayText = `${format(from, 'LLL dd, y', { locale: ptBR })} - ${format(to, 'LLL dd, y', { locale: ptBR })}`;

  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            className="w-[300px] justify-start text-left font-normal"
            id="date"
            variant={'outline'}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {displayText}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-auto p-0"
        >
          <Calendar
            defaultMonth={from}
            initialFocus
            locale={ptBR}
            mode="range"
            numberOfMonths={2}
            onSelect={handleDateSelect}
            selected={{ from, to }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
