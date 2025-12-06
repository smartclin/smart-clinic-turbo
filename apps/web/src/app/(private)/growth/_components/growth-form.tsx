'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { trpc } from '@/utils/trpc';

// -------------------------
// ✅ Zod schema matches Drizzle + your mutation
// -------------------------
const formSchema = z.object({
  dateRecorded: z.date(),
  heightCm: z.number().min(0).nullable().optional(),
  weightKg: z.number().min(0).nullable().optional(),
  headCircumferenceCm: z.number().min(0).nullable().optional(),
  notes: z.string().nullable().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function GrowthForm({
  patientId,
  onSuccessAction, // ⚠️ renamed for Next.js client component rule
}: {
  patientId: string;
  onSuccessAction: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dateRecorded: new Date(),
      notes: '',
    },
  });

  // -------------------------
  // ✅ TRPC mutation
  // -------------------------
  const createMutation = useMutation(
    trpc.growth.create.mutationOptions({
      onSuccess: () => {
        toast.success('Growth record added successfully');
        form.reset();
        onSuccessAction();
        setIsSubmitting(false);
      },
      onError: (error) => {
        toast.error(error.message || 'Failed to add growth record');
        setIsSubmitting(false);
      },
    }),
  );

  const onSubmit = (values: FormValues) => {
    setIsSubmitting(true);

    const clinicId = localStorage.getItem('clinicId');
    if (!clinicId) {
      toast.error('Clinic ID not found');
      setIsSubmitting(false);
      return;
    }

    // -------------------------
    // ✅ Mutation payload fully matches Drizzle schema
    // -------------------------
    createMutation.mutate({
      ...values,
      patientId,
      clinicId,
      patientAgeMonths:
        (12 * (Date.now() - new Date(values.dateRecorded).getTime())) /
        1000 /
        60 /
        60 /
        24 /
        30.4375,
      heightCm: null,
      weightKg: null,
      headCircumferenceCm: null,
      heightPercentile: null,
      weightPercentile: null,
      headCircumferencePercentile: null,
      notes: null,
      growthStatus: null,
      recordedBy: null,
    });
  };

  return (
    <Form {...form}>
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        {/* Date */}
        <FormField
          control={form.control}
          name="dateRecorded"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Measurement Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground',
                      )}
                      variant="outline"
                    >
                      {field.value ? format(field.value, 'PPP') : 'Pick a date'}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>

                <PopoverContent
                  align="start"
                  className="w-auto p-0"
                >
                  <Calendar
                    disabled={(d: Date) => d > new Date()} // ✅ fixed "implicit any"
                    initialFocus
                    mode="single"
                    onSelect={field.onChange}
                    selected={field.value}
                  />
                </PopoverContent>
              </Popover>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Height + Weight */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="heightCm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Height (cm)</FormLabel>
                <FormControl>
                  <Input
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === '' ? null : e.target.valueAsNumber,
                      )
                    }
                    placeholder="e.g., 75.5"
                    step="0.1"
                    type="number"
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="weightKg"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weight (kg)</FormLabel>
                <FormControl>
                  <Input
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === '' ? null : e.target.valueAsNumber,
                      )
                    }
                    placeholder="e.g., 9.2"
                    step="0.01"
                    type="number"
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Head Circ */}
        <FormField
          control={form.control}
          name="headCircumferenceCm"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Head Circumference (cm)</FormLabel>
              <FormControl>
                <Input
                  onChange={(e) =>
                    field.onChange(e.target.value === '' ? null : e.target.valueAsNumber)
                  }
                  placeholder="e.g., 45.0"
                  step="0.1"
                  type="number"
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea
                  onChange={(e) => field.onChange(e.target.value)}
                  placeholder="Additional observations or comments"
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          className="w-full"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Adding Record...' : 'Add Growth Record'}
        </Button>
      </form>
    </Form>
  );
}
