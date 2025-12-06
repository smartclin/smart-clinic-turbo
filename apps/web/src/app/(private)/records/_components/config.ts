import z from 'zod';

// --- Text Strings (Centralized) ---
export const TEXT = {
  title: 'New Medical Record',
  description: 'Create a new medical record for patient consultation.',
  patientLabel: 'Patient',
  patientPlaceholder: 'Select a patient',
  patientRequired: 'Patient is required.',
  doctorLabel: 'Doctor',
  doctorPlaceholder: 'Select a doctor',
  doctorRequired: 'Doctor is required.',
  appointmentLabel: 'Appointment',
  appointmentPlaceholder: 'Select an appointment (optional)',
  diagnosisLabel: 'Diagnosis',
  diagnosisPlaceholder: 'Enter diagnosis',
  diagnosisRequired: 'Diagnosis is required.',
  symptomsLabel: 'Symptoms',
  symptomsPlaceholder: 'Describe patient symptoms',
  treatmentLabel: 'Treatment Plan',
  treatmentPlaceholder: 'Describe treatment and medications',
  notesLabel: 'Clinical Notes',
  notesPlaceholder: 'Additional clinical observations',
  followUpLabel: 'Follow-up Date',
  followUpPlaceholder: 'Select follow-up date',
  attachmentsLabel: 'Attachments',
  attachmentsPlaceholder: 'File names (comma separated)',
  buttonCreate: 'Create Medical Record',
  buttonCreating: 'Creating...',
  toastSuccess: 'Medical record created successfully.',
  toastError: 'Failed to create medical record.'
};
// ------------------------------------

export const formSchema = z.object({
  patientId: z.string().min(1, {
    message: TEXT.patientRequired
  }),
  doctorId: z.string().min(1, {
    message: TEXT.doctorRequired
  }),
  appointmentId: z.string().optional(),
  diagnosis: z.string().min(1, {
    message: TEXT.diagnosisRequired
  }),
  symptoms: z.string().optional(),
  treatment: z.string().optional(),
  notes: z.string().optional(),
  followUpDate: z.date().optional(),
  attachments: z.string().optional()
});

export const recordSchema = z.object({
  id: z.string().uuid(),
  patientId: z.string(),
  doctorId: z.string(),
  clinicId: z.string(),
  diagnosis: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  appointmentId: z.string().nullable().optional(),
  symptoms: z.string().nullable().optional(),
  treatment: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  followUpDate: z.date().nullable().optional()
});

export type RecordFormValues = z.infer<typeof recordSchema>;
