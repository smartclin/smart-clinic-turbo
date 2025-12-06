'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { medicalRecordSchema } from '@smart-clinic/shared/schema';
import { useMutation } from '@tanstack/react-query';
import { format, isBefore, startOfToday } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { CalendarIcon, FileText, Loader2, Stethoscope, User } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { trpc } from '@/utils/trpc';

import { recordSchema, TEXT } from './config';

interface AddMedicalRecordFormProps {
  isOpen: boolean;
  patients: { id: string; firstName: string; lastName: string }[];
  doctors: { id: string; name: string; specialty: string }[];
  appointments: {
    id: string;
    date: Date;
    patientId: string;
    doctorId: string;
  }[];
  onSuccess?: () => void;
}

type MedicalRecordFormValues = z.infer<typeof medicalRecordSchema>;

export const AddMedicalRecordForm = ({
  patients,
  doctors,
  appointments,
  onSuccess,
  isOpen,
}: AddMedicalRecordFormProps) => {
  const form = useForm<MedicalRecordFormValues>({
    resolver: zodResolver(recordSchema),
    shouldUnregister: true,
    defaultValues: {
      patientId: '',
      doctorId: '',
      appointmentId: '',
      diagnosis: '',
      symptoms: '',
      treatment: '',
      notes: '',
      followUpDate: undefined,
      attachments: '',
    },
  });

  const selectedPatientId = useWatch({
    control: form.control,
    name: 'patientId',
  });
  const selectedDoctorId = useWatch({
    control: form.control,
    name: 'doctorId',
  });

  const filteredAppointments = useMemo(() => {
    let filtered = appointments;
    if (selectedPatientId) {
      filtered = filtered.filter((a) => a.patientId === selectedPatientId);
    }
    if (selectedDoctorId) {
      filtered = filtered.filter((a) => a.doctorId === selectedDoctorId);
    }

    const currentAppointmentId = form.getValues('appointmentId');
    if (currentAppointmentId && !filtered.some((a) => a.id === currentAppointmentId)) {
      form.setValue('appointmentId', '');
    }

    return filtered;
  }, [appointments, selectedPatientId, selectedDoctorId, form]);

  useEffect(() => {
    if (isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  // Use tRPC mutation
  const createMedicalRecord = useMutation(
    trpc.medicalRecord.create.mutationOptions({
      onSuccess: () => {
        toast.success(TEXT.toastSuccess);
        onSuccess?.();
      },
      onError: (err: unknown) => {
        console.error('Medical record creation error:', err);
        toast.error(TEXT.toastError);
      },
    }),
  );

  // Submit handler
  const onSubmit = (values: MedicalRecordFormValues) => {
    createMedicalRecord.mutate({
      ...values,
      treatment: values.treatment ?? '',
      medications: '',
      notes: values.notes ?? '',
      attachments: values.attachments ?? '',
      followUpDate: values.followUpDate ?? null,
      diagnosis: values.diagnosis ?? '',
      symptoms: values.symptoms ?? '',
      appointmentId: values.appointmentId ?? null,
      encounterDate: new Date(), // or pick from form
      subjective: values.symptoms ?? '',
      objective: '', // can be empty or from a form field
      assessment: '', // empty or from form
      plan: '', // empty or from form
    });
  };
  const isSubmitting = createMedicalRecord.status === 'pending';

  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-500" /> {TEXT.title}
        </DialogTitle>
        <DialogDescription>{TEXT.description}</DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          {/* Patient */}
          <FormField
            control={form.control}
            name="patientId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.patientLabel}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <User className="mr-2 h-4 w-4" />
                      <SelectValue placeholder={TEXT.patientPlaceholder} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem
                        key={patient.id}
                        value={patient.id}
                      >
                        {patient.firstName}
                        {patient.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Doctor */}
          <FormField
            control={form.control}
            name="doctorId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.doctorLabel}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <Stethoscope className="mr-2 h-4 w-4" />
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

          {/* Appointment */}
          <FormField
            control={form.control}
            name="appointmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.appointmentLabel}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? ''}
                >
                  <FormControl>
                    <SelectTrigger>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      <SelectValue placeholder={TEXT.appointmentPlaceholder} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="">No appointment linked</SelectItem>
                    {filteredAppointments.map((apt) => {
                      const patient = patients.find((p) => p.id === apt.patientId);
                      const doctor = doctors.find((d) => d.id === apt.doctorId);
                      return (
                        <SelectItem
                          key={apt.id}
                          value={apt.id}
                        >
                          {format(new Date(apt.date), 'MMM dd, yyyy')} -{' '}
                          {patient?.firstName} {patient?.lastName} with Dr. {doctor?.name}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Diagnosis */}
          <FormField
            control={form.control}
            name="diagnosis"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.diagnosisLabel}</FormLabel>
                <FormControl>
                  <Input
                    placeholder={TEXT.diagnosisPlaceholder}
                    {...field}
                    value={field.value || ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Symptoms */}
          <FormField
            control={form.control}
            name="symptoms"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.symptomsLabel}</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={TEXT.symptomsPlaceholder}
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Treatment */}
          <FormField
            control={form.control}
            name="treatment"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.treatmentLabel}</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={TEXT.treatmentPlaceholder}
                    {...field}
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
                <FormLabel>{TEXT.notesLabel}</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={TEXT.notesPlaceholder}
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Follow-up */}
          <FormField
            control={form.control}
            name="followUpDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{TEXT.followUpLabel}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !field.value && 'text-muted-foreground',
                        )}
                        variant="outline"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value
                          ? format(field.value, 'PPP', { locale: enUS })
                          : TEXT.followUpPlaceholder}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent
                    align="start"
                    className="w-auto p-0"
                  >
                    <Calendar
                      autoFocus={true}
                      disabled={(date) => isBefore(date, startOfToday())}
                      mode="single"
                      onSelect={field.onChange}
                      selected={field.value ?? undefined}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Attachments */}
          <FormField
            control={form.control}
            name="attachments"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{TEXT.attachmentsLabel}</FormLabel>
                <FormControl>
                  <Input
                    placeholder={TEXT.attachmentsPlaceholder}
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button
              className="w-full"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? (
                <span className="flex items-center">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {TEXT.buttonCreating}
                </span>
              ) : (
                TEXT.buttonCreate
              )}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default AddMedicalRecordForm;
