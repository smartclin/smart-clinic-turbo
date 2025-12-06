import { z } from 'zod';

export const TEXT = {
  title: 'New Appointment',
  description: 'Create a new appointment for your clinic.',
  patientLabel: 'Patient',
  patientPlaceholder: 'Select a patient',
  patientRequired: 'Patient is required.',
  doctorLabel: 'Doctor',
  doctorPlaceholder: 'Select a doctor',
  doctorRequired: 'Doctor is required.',
  priceLabel: 'Appointment Price',
  priceRequired: 'Price is required.',
  dateLabel: 'Date',
  datePlaceholder: 'Select a date',
  dateRequired: 'Date is required.',
  timeLabel: 'Time',
  timePlaceholder: 'Select a time slot',
  timeRequired: 'Time is required.',
  unavailable: '(Unavailable)',
  buttonCreate: 'Create Appointment',
  buttonCreating: 'Creating...',
  toastSuccess: 'Appointment created successfully.',
  toastError: 'Failed to create appointment.'
} as const;

export const formSchema = z.object({
  patientId: z.string().min(1, {
    message: TEXT.patientRequired
  }),
  doctorId: z.string().min(1, {
    message: TEXT.doctorRequired
  }),
  appointmentPrice: z.number().min(0.01, {
    message: TEXT.priceRequired
  }),
  date: z.date({
    message: TEXT.dateRequired
  }),
  time: z.string().min(1, {
    message: TEXT.timeRequired
  })
});
