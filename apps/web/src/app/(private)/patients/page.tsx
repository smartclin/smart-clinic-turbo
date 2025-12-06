import { auth } from '@smart-clinic/auth';
import db from '@smart-clinic/db';
import { patient } from '@smart-clinic/db/schema/clinic';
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
import AddPatientButton from './_components/add-patient-button';
import { patientsTableColumns } from './_components/table-columns';

const PatientsPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const patients = await db.query.patient.findMany({
    where: eq(patient.clinicId, session?.user.clinic?.id ?? ''),
  });
  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Patients</PageTitle>
          <PageDescription>Manage your clinic&apos;s patients</PageDescription>
        </PageHeaderContent>
        <PageActions>
          <AddPatientButton />
        </PageActions>
      </PageHeader>
      <PageContent>
        <DataTable
          columns={patientsTableColumns}
          data={patients}
        />
      </PageContent>
    </PageContainer>
  );
};

export default PatientsPage;
