'use client';

import type { patient } from '@smart-clinic/db/schema/index';
import { useMutation } from '@tanstack/react-query';
import { EditIcon, Loader2, MoreVerticalIcon, TrashIcon } from 'lucide-react';
import { useState } from 'react';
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
import { Dialog } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { queryClient, trpc } from '@/utils/trpc';

import UpsertPatientForm from './upsert-patient-form';

interface PatientsTableActionsProps {
  patient: typeof patient.$inferSelect;
}

const PatientsTableActions = ({ patient }: PatientsTableActionsProps) => {
  const [upsertDialogIsOpen, setUpsertDialogIsOpen] = useState(false);

  // ✅ tRPC delete mutation
  const deletePatient = useMutation(
    trpc.patient.delete.mutationOptions({
      onSuccess: () => {
        toast.success('Patient successfully deleted.');
        // You can use either specific invalidate or full invalidate:
        queryClient.invalidateQueries({ queryKey: ['patient', 'getAll'] }); // safer if you have multiple queries under patient
      },
      onError: () => {
        toast.error('Failed to delete patient. Please try again.');
      },
    }),
  );

  const handleDelete = (id: string) => {
    deletePatient.mutate({ id });
  };

  const isDeleting = deletePatient.isPending;

  return (
    <Dialog
      onOpenChange={setUpsertDialogIsOpen}
      open={upsertDialogIsOpen}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            aria-label="More actions"
            size="icon"
            variant="ghost"
          >
            <MoreVerticalIcon className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuLabel className="font-semibold">{`${patient.firstName} ${patient.lastName}`}</DropdownMenuLabel>
          <DropdownMenuSeparator />

          {/* EDIT Action */}
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => setUpsertDialogIsOpen(true)}
          >
            <EditIcon className="mr-2 h-4 w-4" />
            Edit Patient
          </DropdownMenuItem>

          {/* DELETE Action (Wrapped in AlertDialog) */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                className="cursor-pointer text-red-600 focus:bg-red-50 dark:focus:bg-red-900/50"
                onSelect={(e: Event) => e.preventDefault()}
              >
                <TrashIcon className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Are you sure you want to delete this patient?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete{' '}
                  <strong>{`${patient.firstName} ${patient.lastName}`}</strong> and all
                  their associated data.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
                  disabled={isDeleting}
                  onClick={() => handleDelete(patient.id)}
                >
                  {isDeleting ? (
                    <span className="flex items-center">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deleting...
                    </span>
                  ) : (
                    'Delete Patient'
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Upsert (Edit) Form */}
      <UpsertPatientForm
        isOpen={upsertDialogIsOpen}
        onSuccess={() => setUpsertDialogIsOpen(false)}
        patient={patient}
      />
    </Dialog>
  );
};

export default PatientsTableActions;
