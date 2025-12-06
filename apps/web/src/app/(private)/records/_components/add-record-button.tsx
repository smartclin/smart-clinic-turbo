'use client';

import type { appointment, doctor, patient } from '@smart-clinic/db/schema/index';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';

import AddMedicalRecordForm from './add-record-form';

// FIX: Define the props using Pick<...> to match the limited columns selected in page.tsx
interface AddMedicalRecordButtonProps {
  patients: Pick<typeof patient.$inferSelect, 'id' | 'firstName' | 'lastName'>[];
  doctors: Pick<typeof doctor.$inferSelect, 'id' | 'name' | 'specialty'>[];
  appointments: Pick<
    typeof appointment.$inferSelect,
    'id' | 'date' | 'patientId' | 'doctorId'
  >[];
}

const AddMedicalRecordButton = ({
  patients,
  doctors,
  appointments,
}: AddMedicalRecordButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      onOpenChange={setIsOpen}
      open={isOpen}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Medical Record
        </Button>
      </DialogTrigger>
      <AddMedicalRecordForm
        appointments={appointments}
        doctors={doctors}
        isOpen={isOpen}
        onSuccess={() => setIsOpen(false)}
        patients={patients}
      />
    </Dialog>
  );
};

export default AddMedicalRecordButton;
