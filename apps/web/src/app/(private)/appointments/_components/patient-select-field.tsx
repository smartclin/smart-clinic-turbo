import type { patient as patientsTable } from '@smart-clinic/db/schema/index';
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

interface PatientSelectFieldProps {
  control: Control<z.infer<typeof formSchema>>;
  patients: Pick<typeof patientsTable.$inferSelect, 'id' | 'firstName' | 'lastName'>[];
}

export function PatientSelectField({ control, patients }: PatientSelectFieldProps) {
  return (
    <FormField
      control={control}
      name="patientId"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{TEXT.patientLabel}</FormLabel>
          <Select
            defaultValue={field.value}
            onValueChange={field.onChange}
          >
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={TEXT.patientPlaceholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {patients.map((patient) => (
                <SelectItem
                  key={patient.id}
                  value={patient.id}
                >
                  {patient.firstName} {patient.lastName}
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
