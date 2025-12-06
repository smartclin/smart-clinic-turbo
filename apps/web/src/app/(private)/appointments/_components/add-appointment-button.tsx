'use client';

import type {
  doctor as doctorsTable,
  patient as patientsTable,
} from '@smart-clinic/db/schema/index';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';

import AddAppointmentForm from './add-appointment-form';

interface AddAppointmentButtonProps {
  patients: (typeof patientsTable.$inferSelect)[];
  doctors: (typeof doctorsTable.$inferSelect)[];
}

const AddAppointmentButton = ({ patients, doctors }: AddAppointmentButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog
      onOpenChange={setIsOpen}
      open={isOpen}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus />
          New Appointment
        </Button>
      </DialogTrigger>
      <AddAppointmentForm
        doctors={doctors}
        isOpen={isOpen}
        onClientAction={() => setIsOpen(false)}
        patients={patients}
      />
    </Dialog>
  );
};

export default AddAppointmentButton;
