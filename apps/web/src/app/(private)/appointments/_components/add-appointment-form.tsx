'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { doctor, patient } from '@smart-clinic/db/schema/index';
import { useMutation, useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { queryClient, trpc } from '@/utils/trpc';
import { formSchema, TEXT } from './config';
import { DatePickerField } from './date-picker-field';
import { DoctorSelectField } from './doctor-select-field';
import { PatientSelectField } from './patient-select-field';
import { PriceInputField } from './price-input-field';
import { SubmitButton } from './submit-button';
import { TimeSelectField } from './time-select-field';

interface AddAppointmentFormProps {
  isOpen: boolean;
  patients: Pick<typeof patient.$inferSelect, 'id' | 'firstName' | 'lastName'>[];
  doctors: Pick<
    typeof doctor.$inferSelect,
    | 'id'
    | 'name'
    | 'specialty'
    | 'appointmentPrice'
    | 'availableFromWeekDay'
    | 'availableToWeekDay'
  >[];
  // Renamed to avoid the Server Action warning
  onClientAction?: () => void;
}

interface TimeSlot {
  label: string;
  value: string;
  available: boolean;
}

interface TRPCTimeSlot {
  from: Date;
  to: Date;
  available: boolean;
}

export default function AddAppointmentForm({
  patients,
  doctors,
  onClientAction,
  isOpen,
}: AddAppointmentFormProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    shouldUnregister: true,
    defaultValues: {
      patientId: '',
      doctorId: '',
      appointmentPrice: 0,
      date: undefined,
      time: '',
    },
  });

  // Sync form values to local state
  const watchedPatientId = form.watch('patientId');
  const watchedDoctorId = form.watch('doctorId');
  const watchedDate = form.watch('date');

  useEffect(() => setSelectedPatientId(watchedPatientId), [watchedPatientId]);
  useEffect(() => setSelectedDoctorId(watchedDoctorId), [watchedDoctorId]);
  useEffect(() => setSelectedDate(watchedDate), [watchedDate]);

  // Update appointment price when doctor changes
  useEffect(() => {
    if (!selectedDoctorId) {
      return;
    }
    const doctor = doctors.find((d) => d.id === selectedDoctorId);
    if (doctor) {
      form.setValue('appointmentPrice', doctor.appointmentPrice / 100, {
        shouldValidate: true,
      });
    }
  }, [selectedDoctorId, doctors, form]);

  // Reset form when modal opens
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    form.reset({
      patientId: '',
      doctorId: '',
      appointmentPrice: 0,
      date: undefined,
      time: '',
    });
    setIsCalendarOpen(false);
  }, [isOpen, form]);

  // Clear time when doctor/date changes
  useEffect(() => form.setValue('time', ''), [form]);

  // ✅ TRPC: Get available times
  const { data: availableTimes = [], isFetching: isLoadingTimes } = useQuery(
    trpc.appointments.getAvailableTimes.queryOptions({
      doctorId: selectedDoctorId,
      date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '',
    }),
  );

  // Map TRPC Date slots to string-based TimeSlot for Select component
  const timeOptions: TimeSlot[] = (availableTimes as unknown as TRPCTimeSlot[]).map(
    (t) => ({
      label: `${format(t.from, 'HH:mm')} - ${format(t.to, 'HH:mm')}`,
      value: `${format(t.from, 'HH:mm')}-${format(t.to, 'HH:mm')}`,
      available: t.available,
    }),
  );

  // TRPC: Create appointment
  const createAppointmentMutation = useMutation(
    trpc.appointments.create.mutationOptions({
      onSuccess: () => {
        toast.success(TEXT.toastSuccess);
        queryClient.invalidateQueries(
          trpc.appointments.getAllForClinic.queryOptions({
            clinicId: localStorage.getItem('clinicId') ?? '',
          }),
        );
        onClientAction?.();
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createAppointmentMutation.mutate({
      ...values,
      appointmentPrice: Math.round(values.appointmentPrice * 100),
      date: values.date,
    });
  };

  const isDateTimeEnabled = Boolean(selectedDoctorId && selectedPatientId);

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>{TEXT.title}</DialogTitle>
        <DialogDescription>{TEXT.description}</DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <PatientSelectField
            control={form.control}
            patients={patients}
          />
          <DoctorSelectField
            control={form.control}
            doctors={doctors}
          />
          <PriceInputField
            control={form.control}
            selectedDoctorId={selectedDoctorId}
          />
          <DatePickerField
            control={form.control}
            doctors={doctors}
            isCalendarOpen={isCalendarOpen}
            isDateTimeEnabled={isDateTimeEnabled}
            selectedDoctorId={selectedDoctorId}
            setIsCalendarOpen={setIsCalendarOpen}
          />
          <TimeSelectField
            availableTimes={timeOptions}
            control={form.control}
            isDateTimeEnabled={isDateTimeEnabled}
            isLoadingTimes={isLoadingTimes}
            selectedDate={selectedDate}
          />
          <DialogFooter>
            <SubmitButton
              isLoadingTimes={isLoadingTimes}
              isPending={createAppointmentMutation.isPending}
            />
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
