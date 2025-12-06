'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';

import UpsertPatientForm from './upsert-patient-form';

const AddPatientButton = () => {
  // State controls the open/close status of the dialog
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      onOpenChange={setIsOpen}
      open={isOpen}
    >
      <DialogTrigger asChild>
        <Button>
          {/* Use 'mr-2' utility for standard spacing between icon and text */}
          <Plus className="mr-2 h-4 w-4" />
          Add Patient
        </Button>
      </DialogTrigger>

      {/* The form acts as the DialogContent. Passing isOpen ensures the form
                can conditionally handle mounting/unmounting or focus management. */}
      <UpsertPatientForm
        isOpen={isOpen}
        onSuccess={() => setIsOpen(false)}
      />
    </Dialog>
  );
};

export default AddPatientButton;
