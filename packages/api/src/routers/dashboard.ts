import { dashboardQueries } from '@smart-clinic/db/queries/dashboard';
import { z } from 'zod';
import { createTRPCRouter, privateProcedure } from '../index';

export const dashboardRouter = createTRPCRouter({
  getDashboard: privateProcedure
    .input(z.object({ from: z.date(), to: z.date() }))
    .query(async ({ ctx, input }) => {
      const clinicId = ctx.user?.clinic?.id;
      if (!clinicId) {
        throw new Error('Clinic ID is missing from session');
      }

      const { from, to } = input;
      const today = new Date();

      // Fetch all stats concurrently
      const [
        totalRevenue,
        totalAppointments,
        totalPatients,
        totalDoctors,
        todayAppointments,
        dailyAppointmentsData,
        topDoctors,
        topSpecialties,
      ] = await Promise.all([
        dashboardQueries.totalRevenue(clinicId, from, to),
        dashboardQueries.totalAppointments(clinicId, from, to),
        dashboardQueries.totalPatients(clinicId),
        dashboardQueries.totalDoctors(clinicId),
        dashboardQueries.todayAppointments(clinicId, today),
        dashboardQueries.dailyAppointmentsData(clinicId, from, to),
        dashboardQueries.topDoctors(clinicId, from, to),
        dashboardQueries.topSpecialties(clinicId, from, to),
      ]);

      return {
        totalRevenue,
        totalAppointments,
        totalPatients,
        totalDoctors,
        todayAppointments,
        dailyAppointmentsData,
        topDoctors,
        topSpecialties,
      };
    }),
});
