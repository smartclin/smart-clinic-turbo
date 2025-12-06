'use client';

import type { patient } from '@smart-clinic/db/schema/index';
import { Info, Mail, Phone, User } from 'lucide-react';
import { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { formatPhoneNumber, getInitials } from '@/lib/utils';

import UpsertPatientForm from './upsert-patient-form';

interface PatientCardProps {
  patient: typeof patient.$inferSelect;
}

const getSexLabel = (gender: 'male' | 'female'): string => {
  // Using a Map/Object for easy expansion and translation
  const labels = {
    male: 'Male',
    female: 'Female',
  };
  return labels[gender] || 'Unknown';
};

const PatientCard = ({ patient }: PatientCardProps) => {
  const [isUpsertPatientDialogOpen, setIsUpsertPatientDialogOpen] = useState(false);

  const patientName = `${patient.firstName} ${patient.lastName}`;
  const patientInitials = getInitials(patientName);
  const sexLabel = getSexLabel(patient.gender);

  return (
    <Card className="transition-shadow duration-300 hover:shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 border-2 border-primary/70">
            <AvatarFallback className="bg-primary font-bold text-primary-foreground">
              {patientInitials}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-gray-800 text-lg">{patientName}</h3>
            <p className="flex items-center gap-1.5 text-muted-foreground text-sm">
              <User className="h-3.5 w-3.5" />
              {sexLabel}
            </p>
          </div>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="flex flex-col gap-2 pt-4">
        {/* Contact Badges: Use smaller text and tighter layout */}
        <Badge
          className="justify-start text-sm"
          variant="secondary"
        >
          <Mail className="mr-2 h-4 w-4 text-blue-500" />
          {patient.email}
        </Badge>
        <Badge
          className="justify-start text-sm"
          variant="secondary"
        >
          <Phone className="mr-2 h-4 w-4 text-green-500" />
          {formatPhoneNumber(patient.phone)}
        </Badge>

        {/* NOTE: Removed the redundant 'Sex' badge as it's already in the header */}
      </CardContent>
      <Separator />
      <CardFooter className="flex flex-col gap-2 pt-4">
        <Dialog
          onOpenChange={setIsUpsertPatientDialogOpen}
          open={isUpsertPatientDialogOpen}
        >
          <DialogTrigger asChild>
            <Button
              className="w-full"
              variant="outline"
            >
              <Info className="mr-2 h-4 w-4" />
              View Details / Edit
            </Button>
          </DialogTrigger>
          <UpsertPatientForm
            isOpen={isUpsertPatientDialogOpen}
            onSuccess={() => setIsUpsertPatientDialogOpen(false)}
            patient={patient}
          />
        </Dialog>
      </CardFooter>
    </Card>
  );
};

export default PatientCard;
