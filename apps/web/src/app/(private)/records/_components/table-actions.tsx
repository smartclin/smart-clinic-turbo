'use client';

import type { medicalRecord as medicalRecordTable } from '@smart-clinic/db/schema/index';
import { useMutation } from '@tanstack/react-query';
import { FileText, MoreVerticalIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';
// Assuming this action exists and is correctly defined elsewhere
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
import { queryClient, trpc } from '@/utils/trpc';

// Define the type for a Medical Record with relations
type MedicalRecordWithRelations = typeof medicalRecordTable.$inferSelect & {
  patient: { id: string; name: string };
  doctor: { id: string; name: string };
  appointment: { id: string; date: Date } | null;
};

interface MedicalRecordsTableActionsProps {
  medicalRecord: MedicalRecordWithRelations;
}

const MedicalRecordsTableActions = ({
  medicalRecord,
}: MedicalRecordsTableActionsProps) => {
  // tRPC mutation for deleting a medical record
  const deleteMedicalRecord = useMutation(
    trpc.medicalRecord.delete.mutationOptions({
      onSuccess: () => {
        toast.success('Medical record deleted successfully.');
        // Invalidate the medical record list to refresh UI
        queryClient.invalidateQueries({
          queryKey: ['medicalRecord', 'getPatientMedicalRecords'],
        });
      },
      onError: () => {
        toast.error('Failed to delete medical record.');
      },
    }),
  );

  const handleDelete = () => {
    deleteMedicalRecord.mutate({ id: medicalRecord.id });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
        >
          <MoreVerticalIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        {/* Display relevant info, e.g., the patient's name */}
        <DropdownMenuLabel className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-blue-500" />
          Record for {medicalRecord.patient.name}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Action to View/Edit Medical Record (Placeholder) */}
        <DropdownMenuItem
          onSelect={() => toast.info('View/Edit functionality coming soon!')}
        >
          <FileText className="mr-2 h-4 w-4" />
          View / Edit Record
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Delete Confirmation Dialog */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={(e: { preventDefault: () => unknown }) => e.preventDefault()}
            >
              <TrashIcon className="mr-2 h-4 w-4" />
              Delete Medical Record
            </DropdownMenuItem>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Are you sure you want to delete this medical record?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. The medical record will be permanently
                removed, affecting the patient&apos;s history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-white hover:bg-destructive/90"
                onClick={handleDelete}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default MedicalRecordsTableActions;
