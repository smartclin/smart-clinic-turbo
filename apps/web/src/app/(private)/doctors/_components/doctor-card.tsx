'use client';

import type { doctor } from '@smart-clinic/db/schema/index';
import { useMutation } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { ClockIcon, DollarSignIcon, TrashIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { queryClient, trpc } from '@/utils/trpc';

import { getAvailability } from '../_helpers/availability';
import UpsertDoctorForm from './upsert-doctor-form';

interface DoctorCardProps {
  doctor: typeof doctor.$inferSelect;
}

const formatCurrency = (cents: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    cents / 100,
  );

const DoctorCard = ({ doctor }: DoctorCardProps) => {
  const [isUpsertDoctorDialogOpen, setIsUpsertDoctorDialogOpen] = useState(false);

  // TRPC delete doctor mutation
  const deleteDoctorMutation = useMutation(
    trpc.doctor.delete.mutationOptions({
      onSuccess: () => {
        toast.success('Doctor deleted successfully.');
        queryClient.invalidateQueries({ queryKey: ['doctor', 'list'] });
      },
      onError: () => {
        toast.error('Failed to delete doctor.');
      },
    }),
  );

  const handleDeleteDoctorClick = () => {
    if (!doctor?.id) {
      return;
    }
    deleteDoctorMutation.mutate({ id: doctor.id });
  };

  const doctorInitials = doctor.name
    .split(' ')
    .map((n) => n[0])
    .join('');

  const availability = getAvailability(doctor);

  // date-fns parsing
  const fromTime = parseISO(availability.from.toISOString());
  const toTime = parseISO(availability.to.toISOString());

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Avatar>
            <AvatarFallback>{doctorInitials}</AvatarFallback>
          </Avatar>
          <div>
            <h3>{doctor.name}</h3>
            <p>{doctor.specialty}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Dialog
            onOpenChange={setIsUpsertDoctorDialogOpen}
            open={isUpsertDoctorDialogOpen}
          >
            <DialogTrigger asChild>
              <Button variant="ghost">Edit</Button>
            </DialogTrigger>
            <DialogContent>
              <UpsertDoctorForm
                doctor={doctor}
                isOpen={isUpsertDoctorDialogOpen}
                onSuccess={() => setIsUpsertDoctorDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>

          <Button
            onClick={handleDeleteDoctorClick}
            variant="destructive"
          >
            <TrashIcon className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex items-center gap-4">
          <Badge variant="secondary">
            <ClockIcon className="mr-1 h-3 w-3" />
            {format(fromTime, 'HH:mm')} - {format(toTime, 'HH:mm')}
          </Badge>

          <Badge variant="secondary">
            <DollarSignIcon className="mr-1 h-3 w-3" />{' '}
            {formatCurrency(doctor.appointmentPrice)}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default DoctorCard;
