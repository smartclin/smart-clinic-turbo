import { auth } from '@smart-clinic/auth';
import { appointmentQueries } from '@smart-clinic/db/queries/appointment';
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
import AddAppointmentButton from './_components/add-appointment-button';
import { appointmentsTableColumns } from './_components/table-columns';

const AppointmentsPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const clinicId = session?.user.clinic?.id ?? '';

  const [patients, doctors, appointments] =
    await appointmentQueries.getAllForClinic(clinicId);

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Appointments</PageTitle>
          <PageDescription>Manage all appointments in your clinic</PageDescription>
        </PageHeaderContent>
        <PageActions>
          <AddAppointmentButton
            doctors={doctors}
            patients={patients}
          />
        </PageActions>
      </PageHeader>

      <PageContent>
        <DataTable
          columns={appointmentsTableColumns}
          data={appointments}
        />
      </PageContent>
    </PageContainer>
  );
};

export default AppointmentsPage;
