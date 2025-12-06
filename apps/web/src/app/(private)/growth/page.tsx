'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { trpc } from '@/utils/trpc';
import { PatientGrowthSection } from './_components/growth-section';
import { type Patient, PatientSelector } from './_components/patient-selector';

export default function GrowthTrackingPage() {
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');

  // Fetch all patients
  const patientQuery = useQuery(trpc.patient.getAll.queryOptions());

  // Normalize patients for selector
  const patients: Patient[] = useMemo(() => {
    if (!patientQuery.data?.patients) {
      return [];
    }
    return patientQuery.data.patients.map((p) => ({
      userId: p.userId ?? '',
      id: p.id,
      clinicId: p.clinicId,
      firstName: p.firstName ?? '',
      lastName: p.lastName ?? '',
      email: p.email ?? '',
      phone: p.phone ?? null,
      address: p.address ?? null,
      dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth) : null,
      image: p.image ?? null,
      gender: p.gender,
      createdAt: new Date(p.createdAt),
      updatedAt: p.updatedAt ? new Date(p.updatedAt) : null,
    }));
  }, [patientQuery.data]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-3xl tracking-tight">Growth Tracking</h1>
          <p className="text-muted-foreground">
            Track and monitor patient growth metrics over time
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Patient Selector */}
        <Card>
          <CardHeader>
            <CardTitle>Select Patient</CardTitle>
            <CardDescription>
              Choose a patient to view and manage their growth records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PatientSelector
              isLoading={patientQuery.isPending}
              onPatientSelect={setSelectedPatientId}
              patients={patients}
              selectedPatientId={selectedPatientId}
            />
          </CardContent>
        </Card>

        {/* Growth Section for selected patient */}
        {selectedPatientId ? (
          <PatientGrowthSection patientId={selectedPatientId} />
        ) : null}
      </div>
    </div>
  );
}
