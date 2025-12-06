import { auth } from '@smart-clinic/auth';
import { dashboardQueries } from '@smart-clinic/db/queries/dashboard';
import { add, format } from 'date-fns';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { appointmentsTableColumns } from '@/app/(private)/appointments/_components/table-columns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import AppointmentsChart from './_components/appointments-chart';
import { DatePicker } from './_components/date-picker';
import RecentMedicalRecords from './_components/recent-medical-records';
import MedicalRecordsStats from './_components/record-stats';
import StatsCards from './_components/stats-cards';
import TopDoctors from './_components/top-doctors';
import TopSpecialties from './_components/top-specialties';

interface DashboardPageProps {
  searchParams: Promise<{
    from: string;
    to: string;
  }>;
}
interface DailyAppointment {
  date: string;
  appointments: number;
  revenue: number;
}
const DashboardPage = async ({ searchParams }: DashboardPageProps) => {
  const session = await auth.api.getSession({ headers: await headers() });

  const { from, to } = await searchParams;

  if (!(from && to)) {
    const today = new Date();
    const nextMonth = add(today, { months: 1 });
    redirect(
      `/dashboard?from=${format(today, 'yyyy-MM-dd')}&to=${format(nextMonth, 'yyyy-MM-dd')}`,
    );
  }

  if (!session?.user.clinic) {
    redirect('/clinic-form');
  }
  const clinicId = session.user.clinic.id;

  const fromDate = new Date(from);
  const toDate = new Date(to);
  const today = new Date();

  const [
    totalRevenue,
    totalAppointments,
    totalPatients,
    totalDoctors,
    todayAppointments,
    dailyAppointmentsData,
    recentMedicalRecords,
    medicalRecordsStats,
    topDoctors,
    topSpecialties,
  ] = await Promise.all([
    dashboardQueries.totalRevenue(clinicId, fromDate, toDate),
    dashboardQueries.totalAppointments(clinicId, fromDate, toDate),
    dashboardQueries.totalPatients(clinicId),
    dashboardQueries.totalDoctors(clinicId),
    dashboardQueries.todayAppointments(clinicId, today),
    dashboardQueries.dailyAppointmentsData(clinicId, fromDate, toDate),
    dashboardQueries.recentMedicalRecords(clinicId),
    dashboardQueries.medicalRecordsStats(clinicId),
    dashboardQueries.topDoctors(clinicId, fromDate, toDate),
    dashboardQueries.topSpecialties(clinicId, fromDate, toDate),
  ]);

  const medicalStats = medicalRecordsStats ?? {
    totalRecords: 0,
    recordsThisMonth: 0,
    commonDiagnosis: 'No data',
    recordsTrend: 0,
  };

  const normalizedTodayAppointments = todayAppointments.map((a) => ({
    ...a,
    patient: {
      ...a.patient,
      phone: a.patient.phone ?? '',
      email: a.patient.email ?? '',
    },
  }));

  const normalizedDailyAppointments: DailyAppointment[] = dailyAppointmentsData.map(
    (d) => ({
      date: format(d.date, 'yyyy-MM-dd'),
      appointments: d.total, // rename
      revenue: 0, // or fetch real revenue if available
    }),
  );
  const normalizedTopDoctors = topDoctors.map((d) => ({
    id: d.id,
    name: d.name,
    specialty: d.specialty,
    avatarImageUrl: null, // no avatar returned from DB
    appointments: d.totalAppointments,
  }));
  const normalizedTopSpecialties = topSpecialties.map((s) => ({
    specialty: s.specialty,
    appointments: s.totalAppointments,
  }));

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Dashboard</PageTitle>
          <PageDescription>
            Complete overview of your clinic&apos;s performance and medical activity.
          </PageDescription>
        </PageHeaderContent>
        <PageActions>
          <DatePicker />
        </PageActions>
      </PageHeader>

      <PageContent>
        <StatsCards
          totalAppointments={totalAppointments}
          totalDoctors={totalDoctors}
          totalPatients={totalPatients}
          totalRevenue={totalRevenue}
        />

        <MedicalRecordsStats
          commonDiagnosis={medicalStats.commonDiagnosis ?? 'No data'}
          recordsThisMonth={medicalStats.recordsThisMonth ?? 0}
          recordsTrend={medicalStats.recordsTrend ?? 0}
          totalRecords={medicalStats.totalRecords ?? 0}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AppointmentsChart dailyAppointmentsData={normalizedDailyAppointments} />{' '}
          </div>
          <div className="space-y-6">
            <TopDoctors doctors={normalizedTopDoctors} />{' '}
            <TopSpecialties topSpecialties={normalizedTopSpecialties} />{' '}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Today's Appointments</CardTitle>
                  <span className="text-muted-foreground text-sm">
                    {todayAppointments.length} appointments
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={appointmentsTableColumns}
                  data={normalizedTodayAppointments}
                />
              </CardContent>
            </Card>
          </div>

          <RecentMedicalRecords records={recentMedicalRecords} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-center">
                <div className="font-bold text-2xl text-blue-600">
                  {totalAppointments}
                </div>
                <div className="text-blue-700 text-sm">Total Appointments</div>
              </div>
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center">
                <div className="font-bold text-2xl text-green-600">
                  {medicalStats.totalRecords ?? 0}
                </div>
                <div className="text-green-700 text-sm">Medical Records</div>
              </div>
              <div className="rounded-lg border border-purple-200 bg-purple-50 p-4 text-center">
                <div className="font-bold text-2xl text-purple-600">{totalPatients}</div>
                <div className="text-purple-700 text-sm">Active Patients</div>
              </div>
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-center">
                <div className="font-bold text-2xl text-orange-600">{totalDoctors}</div>
                <div className="text-orange-700 text-sm">Doctors</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </PageContent>
    </PageContainer>
  );
};

export default DashboardPage;
