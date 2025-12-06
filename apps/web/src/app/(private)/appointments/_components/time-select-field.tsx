import { useMemo } from 'react';
import type { Control } from 'react-hook-form';
import type { z } from 'zod';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type formSchema, TEXT } from './config';

interface TimeSlot {
  label: string;
  value: string;
  available: boolean;
}

interface TimeSelectFieldProps {
  control: Control<z.infer<typeof formSchema>>;
  isDateTimeEnabled: boolean;
  selectedDate: Date | undefined;
  isLoadingTimes: boolean;
  availableTimes: TimeSlot[];
}

export function TimeSelectField({
  control,
  isDateTimeEnabled,
  selectedDate,
  isLoadingTimes,
  availableTimes,
}: TimeSelectFieldProps) {
  const optionData = useMemo(() => {
    if (isLoadingTimes) {
      return [
        { label: 'Loading available times...', value: 'loading', available: false },
      ];
    }
    if (!isLoadingTimes && availableTimes.length === 0) {
      return [{ label: 'No available time slots', value: 'no-slots', available: false }];
    }
    return availableTimes;
  }, [availableTimes, isLoadingTimes]);

  return (
    <FormField
      control={control}
      name="time"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{TEXT.timeLabel}</FormLabel>
          <Select
            disabled={!(isDateTimeEnabled || selectedDate) || isLoadingTimes}
            onValueChange={field.onChange}
            value={field.value ?? ''}
          >
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={TEXT.timePlaceholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {optionData.map((time) => (
                <SelectItem
                  disabled={!time.available}
                  key={time.value}
                  value={time.value}
                >
                  {time.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
