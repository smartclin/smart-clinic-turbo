import { auth } from '@smart-clinic/auth';
import db from '@smart-clinic/db';
import { doctor } from '@smart-clinic/db/schema/clinic';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import {
  PageActions,
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from '@/components/ui/page-container';
import AddDoctorButton from './_components/add-doctor-button';
import DoctorCard from './_components/doctor-card';

const DoctorsPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const doctors = await db.query.doctor.findMany({
    where: eq(doctor.clinicId, session?.user.clinic?.id ?? ''),
  });
  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Doctors</PageTitle>
          <PageDescription>Manage your clinic&apos;s doctors</PageDescription>
        </PageHeaderContent>
        <PageActions>
          <AddDoctorButton />
        </PageActions>
      </PageHeader>
      <PageContent>
        <div className="grid grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <DoctorCard
              doctor={doctor}
              key={doctor.id}
            />
          ))}
        </div>
      </PageContent>
    </PageContainer>
  );
};

export default DoctorsPage;
