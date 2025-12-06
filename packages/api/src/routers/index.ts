import { createTRPCRouter, privateProcedure, publicProcedure } from '../index';
import { appointmentRouter } from './appointment';
import { clinicRouter } from './clinic';
import { dashboardRouter } from './dashboard';
import { doctorRouter } from './doctor';
import { growthRouter } from './growth';
import { medicalRecordsRouter } from './medical-records';
import { patientRouter } from './patient';
import { userRouter } from './user';

// ------------------------------------------------------------
// Standalone routers (NOT procedures)
// ------------------------------------------------------------
export const healthCheckRouter = createTRPCRouter({
  check: publicProcedure.query(() => 'OK'),
});

export const privateDataRouter = createTRPCRouter({
  get: privateProcedure.query(({ ctx }) => ({
    message: 'This is private',
    user: ctx.session.user,
  })),
});

// ------------------------------------------------------------
// Main application router
// ------------------------------------------------------------
export const appRouter = createTRPCRouter({
  healthCheck: healthCheckRouter,
  privateData: privateDataRouter,

  appointments: appointmentRouter,
  patient: patientRouter,
  doctor: doctorRouter,
  clinic: clinicRouter,
  user: userRouter,
  dashboard: dashboardRouter,
  growth: growthRouter,
  medicalRecord: medicalRecordsRouter,
});

// ------------------------------------------------------------
// RouterRecord for createCallerFactory (must match appRouter keys)
// ------------------------------------------------------------
export const routerRecord = {
  healthCheck: healthCheckRouter,
  privateData: privateDataRouter,

  appointments: appointmentRouter,
  patient: patientRouter,
  doctor: doctorRouter,
  clinic: clinicRouter,
  user: userRouter,
  dashboard: dashboardRouter,
  growth: growthRouter,
  medicalRecord: medicalRecordsRouter,
};

export type AppRouter = typeof appRouter;
