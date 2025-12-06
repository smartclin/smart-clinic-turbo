import type { doctor } from '@smart-clinic/db/schema/index';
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

interface DoctorSelectFieldProps {
  control: Control<z.infer<typeof formSchema>>;
  doctors: Pick<
    typeof doctor.$inferSelect,
    | 'id'
    | 'name'
    | 'specialty'
    | 'appointmentPrice'
    | 'availableFromWeekDay'
    | 'availableToWeekDay'
  >[];
}

export function DoctorSelectField({ control, doctors }: DoctorSelectFieldProps) {
  return (
    <FormField
      control={control}
      name="doctorId"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{TEXT.doctorLabel}</FormLabel>
          <Select
            defaultValue={field.value}
            onValueChange={field.onChange}
          >
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={TEXT.doctorPlaceholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {doctors.map((doctor) => (
                <SelectItem
                  key={doctor.id}
                  value={doctor.id}
                >
                  {doctor.name} - {doctor.specialty}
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
