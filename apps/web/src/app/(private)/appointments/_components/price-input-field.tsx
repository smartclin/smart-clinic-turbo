import type { Control } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';
import type { z } from 'zod';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

import { type formSchema, TEXT } from './config';

interface PriceInputFieldProps {
  control: Control<z.infer<typeof formSchema>>;
  selectedDoctorId: string;
}

export function PriceInputField({ control, selectedDoctorId }: PriceInputFieldProps) {
  return (
    <FormField
      control={control}
      name="appointmentPrice"
      render={({ field }) => (
        <FormItem>
          <FormLabel>{TEXT.priceLabel}</FormLabel>
          <FormControl>
            <NumericFormat
              allowNegative={false}
              customInput={Input}
              decimalScale={2}
              decimalSeparator="."
              disabled={!selectedDoctorId}
              fixedDecimalScale
              onValueChange={(value) => {
                field.onChange(value.floatValue);
              }}
              prefix="$ "
              thousandSeparator=","
              value={field.value}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
