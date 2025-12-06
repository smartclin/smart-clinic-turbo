/* eslint-disable @typescript-eslint/no-unnecessary-condition */
'use client';

import type { appointment as appointmentsTable } from '@smart-clinic/db/schema/index';
import { useMutation } from '@tanstack/react-query';
import { MoreVerticalIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { trpc } from '@/utils/trpc';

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

interface AppointmentsTableActionsProps {
  appointment: AppointmentWithRelations;
  onAppointmentDeleted?: () => void;
}

const AppointmentsTableActions = ({
  appointment,
  onAppointmentDeleted,
}: AppointmentsTableActionsProps) => {
  const deleteAppointmentMutation = useMutation(
    trpc.appointments.delete.mutationOptions({
      onSuccess: () => {
        toast.success('Appointment deleted successfully.');
        onAppointmentDeleted?.();
      },
      onError: (error) => {
        toast.error(error.message ?? 'Failed to delete appointment.');
      },
    }),
  );

  const handleDelete = () => {
    if (!appointment) {
      return;
    }
    deleteAppointmentMutation.mutate({ id: appointment.id });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          disabled={deleteAppointmentMutation.isPending}
          size="icon"
          variant="ghost"
        >
          <MoreVerticalIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        <DropdownMenuLabel>
          {appointment.patient.firstName} {appointment.patient.lastName}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              disabled={deleteAppointmentMutation.isPending}
              onSelect={(e: Event) => e.preventDefault()}
            >
              <TrashIcon className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Are you sure you want to delete this appointment?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. The appointment will be permanently removed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleteAppointmentMutation.isPending}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-white hover:bg-destructive/90"
                disabled={deleteAppointmentMutation.isPending}
                onClick={handleDelete}
              >
                {deleteAppointmentMutation.isPending ? 'Deleting...' : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AppointmentsTableActions;
