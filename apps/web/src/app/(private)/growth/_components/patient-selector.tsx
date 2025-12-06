// src/app/(private)/growth/_components/patient-selector.tsx

'use client';

import { Loader2 } from 'lucide-react';
// Note: Removed unused import 'Patient' since it's used as a type only
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// ✅ FIX 1: Populate the interface with all required props (Fixes TS2339 & noEmptyInterface)
interface PatientSelectorProps {
  patients: Patient[];
  selectedPatientId: string;
  onPatientSelect: (patientId: string) => void;
  isLoading: boolean;
}
export interface Patient {
  id: string;
  userId: string;
  clinicId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  dateOfBirth?: Date | null;
  image?: string | null;
  gender: 'male' | 'female';
  createdAt: Date;
  updatedAt?: Date | null;
}

// Note: The rest of the logic remains correct, including the noLeakedRender fix

export function PatientSelector({
  patients,
  selectedPatientId,
  onPatientSelect,
  isLoading,
}: PatientSelectorProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (patients.length === 0) {
    return (
      <div className="rounded-lg border p-4 text-center">
        <p className="text-muted-foreground">No patients found</p>
      </div>
    );
  }

  // The noLeakedRender fix pattern is maintained:
  const clearButton = selectedPatientId ? (
    <Button
      onClick={() => onPatientSelect('')}
      type="button"
      variant="outline"
    >
      Clear
    </Button>
  ) : null;

  return (
    <div className="flex items-center space-x-4">
      <Select
        onValueChange={onPatientSelect}
        value={selectedPatientId}
      >
        <SelectTrigger className="w-[300px]">
          <SelectValue placeholder="Select a patient" />
        </SelectTrigger>
        <SelectContent>
          {/* ✅ FIX 2: Explicitly type the parameter 'patient' (Fixes TS7006) */}
          {patients.map((patient: Patient) => (
            <SelectItem
              key={patient.id}
              value={patient.id}
            >
              {patient.firstName} {patient.lastName} • DOB:{' '}
              {patient.dateOfBirth
                ? new Date(patient.dateOfBirth).toLocaleDateString()
                : 'N/A'}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {clearButton}
    </div>
  );
}
