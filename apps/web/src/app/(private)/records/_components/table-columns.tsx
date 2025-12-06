// app/(protected)/medical-records/_components/table-columns.tsx
'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { Calendar, FileText, MoreHorizontal, Stethoscope, User } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Define the proper type with relations that matches your database schema
interface MedicalRecordWithRelations {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  clinicId: string;
  patientId: string;
  doctorId: string;
  appointmentId: string | null;
  diagnosis: string;
  symptoms: string | null;
  treatment: string | null;
  notes: string | null;
  attachments: string | null;
  followUpDate: Date | null;
  // Relations - make them optional and allow null
  patient?: {
    id: string;
    name: string;
    email: string;
  } | null;
  doctor?: {
    name: string;
    specialty: string;
  } | null;
  appointment?: {
    id: string;
    date: Date;
  } | null;
}

export const medicalRecordsTableColumns: ColumnDef<MedicalRecordWithRelations>[] = [
  {
    accessorKey: 'diagnosis',
    header: 'Diagnosis',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4 text-blue-500" />
        <span className="max-w-[200px] truncate font-medium">
          {row.original.diagnosis || 'No diagnosis recorded'}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'patient.name',
    header: 'Patient',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-green-500" />
        <span>{row.original.patient?.name ?? 'Unknown Patient'}</span>
      </div>
    ),
  },
  {
    accessorKey: 'doctor.name',
    header: 'Doctor',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Stethoscope className="h-4 w-4 text-purple-500" />
        <div>
          <div className="font-medium">
            {row.original.doctor?.name ?? 'Unknown Doctor'}
          </div>
          <div className="text-muted-foreground text-sm">
            {row.original.doctor?.specialty ?? 'No specialty'}
          </div>
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: 'Date Created',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-orange-500" />
        <span>{format(new Date(row.original.createdAt), 'MMM dd, yyyy')}</span>
      </div>
    ),
  },
  {
    accessorKey: 'appointmentDate',
    header: 'Appointment Date',
    cell: ({ row }) => {
      const appointmentDate = row.original.appointment?.date;
      return appointmentDate ? (
        <div className="text-muted-foreground text-sm">
          {format(new Date(appointmentDate), 'MMM dd, yyyy')}
        </div>
      ) : (
        <span className="text-muted-foreground text-sm">-</span>
      );
    },
  },
  {
    accessorKey: 'followUpDate',
    header: 'Follow-up',
    cell: ({ row }) => {
      const followUpDate = row.original.followUpDate;
      const today = new Date();
      const isUpcoming = followUpDate && new Date(followUpDate) > today;
      const isOverdue = followUpDate && new Date(followUpDate) < today;

      if (!followUpDate) {
        return <span className="text-muted-foreground text-sm">-</span>;
      }
      // ---- PRE-COMPUTED VALUES (safe, no leaked rendering) ----
      const followUp = new Date(followUpDate);
      const formattedDate = format(followUp, 'MMM dd');

      let badgeVariant: 'default' | 'destructive' | 'secondary';
      if (isOverdue) {
        badgeVariant = 'destructive';
      } else if (isUpcoming) {
        badgeVariant = 'default';
      } else {
        badgeVariant = 'secondary';
      }

      const label = isOverdue ? `${formattedDate} (Overdue)` : formattedDate;

      return (
        <Badge
          className="capitalize"
          variant={badgeVariant}
        >
          {label}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'attachments',
    header: 'Attachments',
    cell: ({ row }) => {
      const attachments = row.original.attachments
        ? JSON.parse(row.original.attachments)
        : [];

      return attachments.length > 0 ? (
        <Badge
          className="border-blue-200 bg-blue-50 text-blue-700"
          variant="outline"
        >
          {attachments.length} file{attachments.length !== 1 ? 's' : ''}
        </Badge>
      ) : (
        <span className="text-muted-foreground text-sm">None</span>
      );
    },
  },
  {
    accessorKey: 'symptoms',
    header: 'Symptoms',
    cell: ({ row }) => {
      const symptoms = row.original.symptoms;
      return symptoms ? (
        <div className="max-w-[150px]">
          <span className="line-clamp-1 text-sm">{symptoms}</span>
        </div>
      ) : (
        <span className="text-muted-foreground text-sm">-</span>
      );
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const record = row.original;

      const handleViewDetails = () => {
        // Implement view details logic
        console.log('View details for record:', record.id);
      };

      const handleEditRecord = () => {
        // Implement edit record logic
        console.log('Edit record:', record.id);
      };

      const handleDeleteRecord = () => {
        // Implement delete record logic
        console.log('Delete record:', record.id);
      };

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              className="h-8 w-8 p-0"
              variant="ghost"
            >
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48"
          >
            <DropdownMenuLabel>Record Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleViewDetails}>
              <FileText className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleEditRecord}>
              <Stethoscope className="mr-2 h-4 w-4" />
              Edit Record
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(record.id)}>
              <User className="mr-2 h-4 w-4" />
              Copy Record ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600"
              onClick={handleDeleteRecord}
            >
              <MoreHorizontal className="mr-2 h-4 w-4" />
              Delete Record
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
