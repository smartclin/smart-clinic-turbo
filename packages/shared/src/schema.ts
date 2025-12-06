import { DateTime } from 'luxon'; // for timezone-aware dates
import { z } from 'zod';

// --- Helpers ---
export const nowInEgypt = () => DateTime.now().setZone('Africa/Cairo').toJSDate();

export const addAppointmentSchema = z.object({
  patientId: z.uuid({
    error: 'Patient is mandatory.',
  }),
  doctorId: z.uuid({
    error: 'Doctor is mandatory.',
  }),
  date: z.date({
    error: 'Date is mandatory.',
  }),
  time: z.string().min(1, {
    error: 'Time mandatory.',
  }),
  appointmentPrice: z.number().min(1, {
    error: 'Priccea is mandatory.',
  }),
});

export const medicalRecordSchema = z.object({
  id: z.uuid(),
  patientId: z.uuid(),
  appointmentId: z.uuid().optional().nullable(),
  doctorId: z.uuid(),
  clinicId: z.uuid(),
  diagnosis: z.string().min(1, 'Diagnosis is required'),
  symptoms: z.string().optional().nullable(),
  treatment: z.string().optional().nullable(),
  medications: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  attachments: z.string().optional().nullable(), // could store JSON array of URLs
  followUpDate: z.date().optional().nullable(),
  createdAt: z.date().default(() => nowInEgypt()),
  updatedAt: z.date().default(() => nowInEgypt()),
});

export const upsertDoctorSchema = z
  .object({
    id: z.uuid().optional(),
    name: z.string().trim().min(1, {
      error: 'Nome é obrigatório.',
    }),
    specialty: z.string().trim().min(1, {
      error: 'Especialidade é obrigatória.',
    }),
    appointmentPrice: z.number().min(1, {
      error: 'Appointment price is required.',
    }),
    email: z.email({
      error: 'Invalid Email Address.',
    }),
    availableFromWeekDay: z.number().min(0).max(6),
    availableToWeekDay: z.number().min(0).max(6),
    availableFromTime: z.string().min(1, {
      error: 'Start time must be in HH:mm format',
    }),
    availableToTime: z.string().min(1, {
      error: 'End time must be in HH:mm format',
    }),
  })
  .refine((data) => data.availableFromTime < data.availableToTime, {
    path: ['availableToTime'],
    error: 'Start time cannot be after end time.',
  });

export type UpsertDoctorSchema = z.infer<typeof upsertDoctorSchema>;

export const upsertPatientSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1, {
    error: 'Name is Required.',
  }),
  email: z.email({
    error: 'Invalid Email Address.',
  }),
  phone: z.string().trim().min(1, {
    error: 'Phone number is required and must be at least 5 digits.',
  }),
  gender: z.enum(['male', 'female'], {
    error: (issue) => (issue.input === undefined ? 'Sex is required.' : undefined),
  }),
});

export type UpsertPatientSchema = z.infer<typeof upsertPatientSchema>;
