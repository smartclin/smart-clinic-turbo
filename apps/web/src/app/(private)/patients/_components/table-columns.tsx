'use client';

import type { patient } from '@smart-clinic/db/schema/index';
import type { ColumnDef } from '@tanstack/react-table';
import { formatPhoneNumber } from '@/lib/utils';

import PatientsTableActions from './table-actions';

// Define the type alias for clarity
type Patient = typeof patient.$inferSelect;

export const patientsTableColumns: ColumnDef<Patient>[] = [
  {
    id: 'firstName',
    accessorFn: (row) => `${row.firstName} ${row.lastName}`,
    header: 'FirstName',
    cell: ({ row }) => `${row.original.firstName} ${row.original.lastName}`,
  },
  {
    id: 'lastName',
    accessorFn: (row) => `${row.firstName} ${row.lastName}`,
    header: 'LastName',
    cell: ({ row }) => `${row.original.firstName} ${row.original.lastName}`,
  },
  {
    id: 'email',
    accessorKey: 'email',
    header: 'Email',
  },
  {
    id: 'phone',
    accessorKey: 'phone',
    header: 'Phone', // Translated from 'Telefone'
    cell: ({ row }) => {
      const phone = row.original.phone;
      if (!phone) {
        return <span className="text-muted-foreground">—</span>;
      }

      return formatPhoneNumber(phone);
    },
  },
  {
    id: 'gender',
    accessorKey: 'gender',
    header: 'Gender', // Translated from 'Sexo'
    cell: ({ row }) => {
      const gender = row.original.gender;
      // Use a conditional expression for direct translation
      return gender === 'male' ? 'Male' : 'Female'; // Translated from 'Masculino'/'Feminino'
    },
  },
  {
    id: 'actions',
    // No accessorKey as this column contains custom UI
    header: '', // Keep header empty for actions column
    cell: ({ row }) => {
      const patient = row.original;
      return <PatientsTableActions patient={patient} />;
    },
    // Ensure actions column is small and stays on the right
    size: 50,
    enableSorting: false,
  },
];
