import { GrowthRecordDAL } from '@smart-clinic/db/controllers/growthRecord-dal';
import { PatientDAL } from '@smart-clinic/db/controllers/patient-dal';
import { growthRecordSchema } from '@smart-clinic/shared';
import z from 'zod';
import { createTRPCRouter, privateProcedure } from '..';

export const growthRouter = createTRPCRouter({
  // Get all growth records for a patient
  getByPatientId: privateProcedure
    .input(
      z.object({
        patientId: z.uuid(),
        clinicId: z.uuid().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const dal = new GrowthRecordDAL(ctx.db);
      return dal.findByPatient(input.patientId);
    }),

  // Get growth chart data (formatted for charts)
  getChartData: privateProcedure
    .input(
      z.object({
        patientId: z.uuid(),
        clinicId: z.uuid().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const dal = new GrowthRecordDAL(ctx.db);
      return dal.getGrowthChartData(input.patientId);
    }),

  // Get latest growth record for a patient
  getLatest: privateProcedure
    .input(
      z.object({
        patientId: z.uuid(),
        clinicId: z.uuid().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const dal = new GrowthRecordDAL(ctx.db);
      return dal.getLatestGrowthRecord(input.patientId);
    }),

  // Get percentiles for specific measurement
  getPercentiles: privateProcedure
    .input(
      z.object({
        patientId: z.uuid(),
        measurement: z.enum(['height', 'weight', 'headCircumference']),
        clinicId: z.uuid().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const dal = new GrowthRecordDAL(ctx.db);
      return dal.getGrowthPercentiles(input.patientId, input.measurement);
    }),

  // Create new growth record
  create: privateProcedure
    .input(growthRecordSchema.omit({ id: true, createdAt: true, updatedAt: true }))
    .mutation(async ({ ctx, input }) => {
      const dal = new GrowthRecordDAL(ctx.db);

      // Calculate age in months from date of birth
      if (input.patientId) {
        const patientDal = new PatientDAL(ctx.db);
        const patient = await patientDal.findById(input.patientId);
        if (patient?.dateOfBirth && input.dateRecorded) {
          const dob = new Date(patient.dateOfBirth);
          const recordDate = new Date(input.dateRecorded);
          const ageInMonths =
            (recordDate.getFullYear() - dob.getFullYear()) * 12 +
            (recordDate.getMonth() - dob.getMonth());
          input.patientAgeMonths = ageInMonths;
        }
      }

      return dal.create(input);
    }),

  // Update existing growth record
  update: privateProcedure
    .input(
      z.object({
        id: z.uuid(),
        notes: z.string(),
        data: growthRecordSchema.partial(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const dal = new GrowthRecordDAL(ctx.db);
      return dal.update(input.id, input.data);
    }),

  // Delete growth record
  delete: privateProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const dal = new GrowthRecordDAL(ctx.db);
      return dal.delete(input.id);
    }),

  // Get patient growth summary
  getSummary: privateProcedure
    .input(z.object({ patientId: z.uuid() }))
    .query(async ({ ctx, input }) => {
      const dal = new GrowthRecordDAL(ctx.db);
      const records = await dal.findByPatient(input.patientId);

      if (records.length === 0) {
        return null;
      }

      const latest = records.at(-1);
      const first = records[0];

      // Calculate growth velocity if we have multiple records
      let heightVelocity = null;
      let weightVelocity = null;

      if (records.length > 1 && latest?.patientAgeMonths && first?.patientAgeMonths) {
        const ageDiffMonths = latest?.patientAgeMonths - first?.patientAgeMonths;
        if (ageDiffMonths > 0) {
          if (latest?.heightCm && first?.heightCm) {
            heightVelocity = ((latest?.heightCm - first.heightCm) / ageDiffMonths) * 12; // cm/year
          }
          if (latest?.weightKg && first?.weightKg) {
            weightVelocity = ((latest?.weightKg - first.weightKg) / ageDiffMonths) * 12; // kg/year
          }
        }
      }

      return {
        totalRecords: records.length,
        latestMeasurement: {
          date: latest?.dateRecorded,
          height: latest?.heightCm,
          weight: latest?.weightKg,
          headCircumference: latest?.headCircumferenceCm,
          ageMonths: latest?.patientAgeMonths,
        },
        growthVelocity: {
          height: heightVelocity,
          weight: weightVelocity,
        },
        percentiles: {
          height: latest?.heightPercentile,
          weight: latest?.weightPercentile,
          headCircumference: latest?.headCircumferencePercentile,
        },
      };
    }),
});
