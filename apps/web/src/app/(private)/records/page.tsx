import { auth } from '@smart-clinic/auth';
import db from '@smart-clinic/db';
import {
  appointment,
  doctor,
  medicalRecord,
  patient,
} from '@smart-clinic/db/schema/clinic';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { DataTable } from '@/components/ui/data-table';
import {
  PageActions,
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from '@/components/ui/page-container';
import AddMedicalRecordButton from './_components/add-record-button';
import { medicalRecordsTableColumns } from './_components/table-columns';

// Create a type that matches your database query exactly
type MedicalRecordFromDB = Awaited<
  ReturnType<typeof db.query.medicalRecord.findMany>
>[number];

const MedicalRecordsPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user.clinic?.id) {
    return (
      <PageContainer>
        <PageHeader>
          <PageHeaderContent>
            <PageTitle>Medical Records</PageTitle>
            <PageDescription>
              No clinic assigned. Please contact administrator.
            </PageDescription>
          </PageHeaderContent>
        </PageHeader>
      </PageContainer>
    );
  }

  const clinicId = session.user.clinic.id;

  // Fetch data in parallel
  const [patients, doctors, medicalRecords, appointments] = await Promise.all([
    // Patient Data
    db.query.patient.findMany({
      where: eq(patient.clinicId, clinicId),
      columns: { id: true, firstName: true, lastName: true },
    }),
    // Doctor Data
    db.query.doctor.findMany({
      where: eq(doctor.clinicId, clinicId),
      columns: { id: true, name: true, specialty: true },
    }),
    // Medical Records Data
    db.query.medicalRecord.findMany({
      where: eq(medicalRecord.clinicId, clinicId),
      with: {
        patient: {
          columns: { id: true, firstName: true, lastName: true, email: true },
        },
        doctor: {
          columns: { name: true, specialty: true },
        },
        appointment: {
          columns: { id: true, date: true },
        },
      },
      orderBy: (records, { desc }) => [desc(records.createdAt)],
    }),
    // Appointment Data
    db.query.appointment.findMany({
      where: eq(appointment.clinicId, clinicId),
      columns: { id: true, date: true, patientId: true, doctorId: true },
    }),
  ]);

  // Type assertion to handle the database types properly
  const typedMedicalRecords = medicalRecords as MedicalRecordFromDB[];

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Medical Records</PageTitle>
          <PageDescription>
            Manage patient medical records, diagnoses, and treatment plans
          </PageDescription>
        </PageHeaderContent>
        <PageActions>
          <AddMedicalRecordButton
            appointments={appointments}
            doctors={doctors}
            patients={patients}
          />
        </PageActions>
      </PageHeader>
      <PageContent>
        <DataTable
          columns={medicalRecordsTableColumns}
          data={typedMedicalRecords}
        />
      </PageContent>
    </PageContainer>
  );
};

export default MedicalRecordsPage;
