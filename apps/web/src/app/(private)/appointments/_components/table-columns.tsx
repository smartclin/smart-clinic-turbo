'use client';

import type { appointment as appointmentsTable } from '@smart-clinic/db/schema/index';
import type { ColumnDef } from '@tanstack/react-table';
import { format, toZonedTime } from 'date-fns-tz';

import AppointmentsTableActions from './table-actions';

type AppointmentWithRelations = typeof appointmentsTable.$inferSelect & {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    gender: 'male' | 'female';
  };
  doctor: {
    id: string;
    name: string;
    specialty: string;
  };
};

export const appointmentsTableColumns: ColumnDef<AppointmentWithRelations>[] = [
  {
    id: 'patient',
    accessorKey: 'patient.name',
    header: 'Patient',
  },
  {
    id: 'doctor',
    accessorKey: 'doctor.name',
    header: 'Doctor',
    cell: ({ row }) => row.original.doctor.name,
  },
  {
    id: 'date',
    accessorKey: 'date',
    header: 'Date & Time',
    cell: ({ row }) => {
      const appointment = row.original;
      // Convert UTC date to Cairo timezone
      const zonedDate = toZonedTime(appointment.date, 'Africa/Cairo');
      return format(zonedDate, "dd/MM/yyyy 'at' HH:mm");
    },
  },
  {
    id: 'specialty',
    accessorKey: 'doctor.specialty',
    header: 'Specialty',
  },
  {
    id: 'price',
    accessorKey: 'appointmentPrice',
    header: 'Price',
    cell: ({ row }) => {
      const price = row.original.appointmentPrice / 100;
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD', // or 'EGP'
      }).format(price);
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <AppointmentsTableActions appointment={row.original} />,
  },
];
