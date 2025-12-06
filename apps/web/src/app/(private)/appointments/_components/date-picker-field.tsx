'use client';

import type { doctor } from '@smart-clinic/db/schema/index';
import { format, isBefore, startOfToday } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import type { Control } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

import { type formSchema, TEXT } from './config';

interface DatePickerFieldProps {
  control: Control<z.infer<typeof formSchema>>;
  isDateTimeEnabled: boolean;
  isCalendarOpen: boolean;
  setIsCalendarOpen: Dispatch<SetStateAction<boolean>>;
  selectedDoctorId: string;
  doctors: Pick<
    typeof doctor.$inferSelect,
    'id' | 'availableFromWeekDay' | 'availableToWeekDay'
  >[];
}

export function DatePickerField({
  control,
  isDateTimeEnabled,
  isCalendarOpen,
  setIsCalendarOpen,
  selectedDoctorId,
  doctors,
}: DatePickerFieldProps) {
  const isDateAvailable = (date: Date): boolean => {
    if (!selectedDoctorId) {
      return false;
    }

    const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);
    if (!selectedDoctor) {
      return false;
    }

    const dayOfWeek = date.getDay();

    return (
      dayOfWeek >= selectedDoctor.availableFromWeekDay &&
      dayOfWeek <= selectedDoctor.availableToWeekDay
    );
  };

  const isPastDate = (date: Date) => isBefore(date, startOfToday());

  return (
    <FormField
      control={control}
      name="date"
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{TEXT.dateLabel}</FormLabel>

          <Popover
            onOpenChange={setIsCalendarOpen}
            open={isCalendarOpen}
          >
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    field.value ? 'text-muted-foreground' : '',
                  )}
                  disabled={!isDateTimeEnabled}
                  variant="outline"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {field.value
                    ? format(field.value, 'PPP', { locale: enUS })
                    : TEXT.datePlaceholder}
                </Button>
              </FormControl>
            </PopoverTrigger>

            <PopoverContent
              align="start"
              className="w-auto p-0"
            >
              <Calendar
                autoFocus
                classNames={{
                  day_disabled: 'text-muted-foreground/30 opacity-50 cursor-not-allowed',
                  day_selected:
                    'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
                  day_today:
                    'bg-accent text-accent-foreground font-semibold ring-1 ring-primary/20',
                }}
                disabled={(date: Date) => isPastDate(date) || !isDateAvailable(date)}
                mode="single"
                modifiers={{
                  past: isPastDate,
                  unavailable: (date: Date) => !isDateAvailable(date),
                }}
                modifiersClassNames={{
                  past: 'text-muted-foreground/40 opacity-50 bg-muted/30 cursor-not-allowed',
                  unavailable:
                    'text-muted-foreground/50 opacity-60 bg-muted/20 cursor-not-allowed',
                }}
                onSelect={(date: Date | undefined) => {
                  if (date) {
                    field.onChange(date);
                    setIsCalendarOpen(false);
                  }
                }}
                required={false}
                selected={field.value}
              />
            </PopoverContent>
          </Popover>

          <FormMessage />
        </FormItem>
      )}
    />
  );
}
