/* eslint-disable complexity */
/* eslint-disable max-lines */
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { doctor as doctorsTable } from '@smart-clinic/db/schema/index';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { trpc } from '@/utils/trpc';
import { medicalSpecialties } from '../_constants';

// --- Form schema ---
const doctorSchema = z
  .object({
    name: z.string().trim().min(1, { message: 'Doctor name is required.' }),
    specialty: z.string().trim().min(1, { message: 'Medical specialty is required.' }),
    appointmentPrice: z
      .number()
      .min(1, { message: 'Appointment price must be at least $1.' }),
    availableFromWeekDay: z.string(),
    availableToWeekDay: z.string(),
    availableFromTime: z.string().min(1, { message: 'Start time is required.' }),
    availableToTime: z.string().min(1, { message: 'End time is required.' }),
  })
  .refine((data) => data.availableFromTime < data.availableToTime, {
    message: 'End time must be after start time.',
    path: ['availableToTime'],
  })
  .refine(
    (data) =>
      Number.parseInt(data.availableFromWeekDay, 10) <=
      Number.parseInt(data.availableToWeekDay, 10),
    {
      message: 'End day must be after or same as start day.',
      path: ['availableToWeekDay'],
    },
  );

type DoctorFormValues = z.infer<typeof doctorSchema>;

interface UpsertDoctorFormProps {
  isOpen: boolean;
  doctor?: typeof doctorsTable.$inferSelect;
  onSuccess?: () => void;
}

// --- Constants ---
const TIME_OPTIONS = [
  // Morning
  { value: '05:00:00', label: '5:00 AM', group: 'Morning' },
  { value: '05:30:00', label: '5:30 AM', group: 'Morning' },
  { value: '06:00:00', label: '6:00 AM', group: 'Morning' },
  { value: '06:30:00', label: '6:30 AM', group: 'Morning' },
  { value: '07:00:00', label: '7:00 AM', group: 'Morning' },
  { value: '07:30:00', label: '7:30 AM', group: 'Morning' },
  { value: '08:00:00', label: '8:00 AM', group: 'Morning' },
  { value: '08:30:00', label: '8:30 AM', group: 'Morning' },
  { value: '09:00:00', label: '9:00 AM', group: 'Morning' },
  { value: '09:30:00', label: '9:30 AM', group: 'Morning' },
  { value: '10:00:00', label: '10:00 AM', group: 'Morning' },
  { value: '10:30:00', label: '10:30 AM', group: 'Morning' },
  { value: '11:00:00', label: '11:00 AM', group: 'Morning' },
  { value: '11:30:00', label: '11:30 AM', group: 'Morning' },
  { value: '12:00:00', label: '12:00 PM', group: 'Morning' },
  // Afternoon
  { value: '12:30:00', label: '12:30 PM', group: 'Afternoon' },
  { value: '13:00:00', label: '1:00 PM', group: 'Afternoon' },
  { value: '13:30:00', label: '1:30 PM', group: 'Afternoon' },
  { value: '14:00:00', label: '2:00 PM', group: 'Afternoon' },
  { value: '14:30:00', label: '2:30 PM', group: 'Afternoon' },
  { value: '15:00:00', label: '3:00 PM', group: 'Afternoon' },
  { value: '15:30:00', label: '3:30 PM', group: 'Afternoon' },
  { value: '16:00:00', label: '4:00 PM', group: 'Afternoon' },
  { value: '16:30:00', label: '4:30 PM', group: 'Afternoon' },
  { value: '17:00:00', label: '5:00 PM', group: 'Afternoon' },
  { value: '17:30:00', label: '5:30 PM', group: 'Afternoon' },
  { value: '18:00:00', label: '6:00 PM', group: 'Afternoon' },
  // Evening
  { value: '18:30:00', label: '6:30 PM', group: 'Evening' },
  { value: '19:00:00', label: '7:00 PM', group: 'Evening' },
  { value: '19:30:00', label: '7:30 PM', group: 'Evening' },
  { value: '20:00:00', label: '8:00 PM', group: 'Evening' },
  { value: '20:30:00', label: '8:30 PM', group: 'Evening' },
] as const;

const WEEK_DAYS = [
  { value: '0', label: 'Sunday' },
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
] as const;

export const UpsertDoctorForm = ({
  doctor,
  onSuccess,
  isOpen,
}: UpsertDoctorFormProps) => {
  // Grouped times memoized
  const groupedTimeOptions = useMemo(
    () =>
      TIME_OPTIONS.reduce<
        Record<string, { value: string; label: string; group: string }[]>
      >((acc, option) => {
        if (!acc[option.group]) {
          acc[option.group] = [];
        }
        acc[option.group].push(option);
        return acc;
      }, {}),
    [],
  );

  const defaultValues = useMemo(
    () => ({
      name: doctor?.name ?? '',
      specialty: doctor?.specialty ?? '',
      appointmentPrice: doctor?.appointmentPrice ? doctor.appointmentPrice / 100 : 0,
      availableFromWeekDay: doctor?.availableFromWeekDay.toString() ?? '1',
      availableToWeekDay: doctor?.availableToWeekDay.toString() ?? '5',
      availableFromTime: doctor?.availableFromTime ?? '08:00:00',
      availableToTime: doctor?.availableToTime ?? '17:00:00',
    }),
    [doctor],
  );

  const form = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues,
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(defaultValues);
    }
  }, [isOpen, defaultValues, form]);

  const upsertDoctorMutation = useMutation(
    trpc.doctor.upsert.mutationOptions({
      onSuccess: () => {
        toast.success(
          doctor ? 'Doctor updated successfully' : 'Doctor added successfully',
        );
        onSuccess?.();
      },
      onError: (error: { message?: string }) => {
        toast.error(error.message ?? 'Failed to save doctor');
      },
    }),
  );

  const onSubmit = (values: DoctorFormValues) => {
    upsertDoctorMutation.mutate({
      id: doctor?.id,
      email: doctor?.email ?? '',
      name: values.name,
      specialty: values.specialty,
      appointmentPrice: Math.round(values.appointmentPrice * 100),
      availableFromWeekDay: Number.parseInt(values.availableFromWeekDay, 10),
      availableToWeekDay: Number.parseInt(values.availableToWeekDay, 10),
      availableFromTime: values.availableFromTime,
      availableToTime: values.availableToTime,
    });
  };

  const isEditing = !!doctor;
  const isLoading = upsertDoctorMutation.isPending;

  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle className="font-semibold text-xl">
          {isEditing ? 'Edit Pediatrician' : 'Add New Pediatrician'}
        </DialogTitle>
        <DialogDescription className="text-muted-foreground text-sm">
          {isEditing
            ? "Update the pediatrician's information and availability."
            : 'Add a new pediatrician to your clinic.'}
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          className="space-y-6"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg">Basic Information</h3>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Doctor Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter pediatrician's full name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="specialty"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medical Specialty</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select medical specialty" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {medicalSpecialties.map((specialty) => (
                        <SelectItem
                          key={specialty.value}
                          value={specialty.value}
                        >
                          {specialty.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="appointmentPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Consultation Fee</FormLabel>
                  <FormControl>
                    <NumericFormat
                      allowLeadingZeros={false}
                      allowNegative={false}
                      customInput={Input}
                      decimalScale={2}
                      decimalSeparator="."
                      fixedDecimalScale
                      name={field.name}
                      onBlur={field.onBlur}
                      onValueChange={(values) => field.onChange(values.floatValue ?? 0)}
                      placeholder="$0.00"
                      thousandSeparator=","
                      value={field.value}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Availability Section */}
          <div className="space-y-4">
            <h3 className="font-medium text-lg">Weekly Availability</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="availableFromWeekDay"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Available From</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Start day" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {WEEK_DAYS.map((day) => (
                          <SelectItem
                            key={day.value}
                            value={day.value}
                          >
                            {day.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="availableToWeekDay"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Available To</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="End day" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {WEEK_DAYS.map((day) => (
                          <SelectItem
                            key={day.value}
                            value={day.value}
                          >
                            {day.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="availableFromTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select start time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="max-h-[300px]">
                        {Object.entries(groupedTimeOptions).map(([group, options]) => (
                          <SelectGroup key={group}>
                            <SelectLabel>{group}</SelectLabel>
                            {options.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="availableToTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select end time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="max-h-[300px]">
                        {Object.entries(groupedTimeOptions).map(([group, options]) => (
                          <SelectGroup key={group}>
                            <SelectLabel>{group}</SelectLabel>
                            {options.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              className="w-full sm:w-auto"
              disabled={isLoading}
              size="lg"
              type="submit"
            >
              {isEditing ? 'Update Pediatrician' : 'Add Pediatrician'}
              {!(isEditing || isLoading) && 'Add Pediatrician'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default UpsertDoctorForm;
