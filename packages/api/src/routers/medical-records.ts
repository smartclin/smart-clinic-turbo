// src/server/api/routers/medical-records.ts
import { medicalRecordQueries } from '@smart-clinic/db/queries/medicalRecord';
import { appointment, doctor } from '@smart-clinic/db/schema/clinic';
import { medicalRecordSchema } from '@smart-clinic/shared';
import { nowInEgypt } from '@smart-clinic/shared/schema';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { Context } from '../context';
import { createTRPCRouter, privateProcedure } from '../index';

const updateMedicalRecordSchema = medicalRecordSchema.partial().extend({
  id: z.uuid(),
});

// Helper to assert user and clinic
function assertUserAndClinic(ctx: Context) {
  if (!ctx.user) {
    throw new Error('User not found in context');
  }
  if (!ctx.user.clinic) {
    throw new Error('Clinic not found in user context');
  }
  return ctx.user.clinic.id;
}

export const medicalRecordsRouter = createTRPCRouter({
  create: privateProcedure.input(medicalRecordSchema).mutation(async ({ input, ctx }) => {
    const clinicId = assertUserAndClinic(ctx);

    const recordData = medicalRecordSchema.parse({
      ...input,
      clinicId,
      createdAt: nowInEgypt(),
      updatedAt: nowInEgypt(),
    });

    const [record] = await medicalRecordQueries.create(recordData);

    revalidatePath('/medical-records');
    revalidatePath(`/patients/${input.patientId}`);
    revalidatePath('/dashboard');

    return { success: true, record };
  }),

  update: privateProcedure
    .input(updateMedicalRecordSchema)
    .mutation(async ({ input, ctx }) => {
      const clinicId = assertUserAndClinic(ctx);
      const { id, ...updateData } = input;

      const existingRecord = await medicalRecordQueries.findById(id, clinicId);
      const [updatedRecord] = await medicalRecordQueries.update(id, clinicId, updateData);

      revalidatePath('/medical-records');
      revalidatePath(`/patients/${existingRecord?.patientId}`);
      revalidatePath(`/medical-records/${id}`);

      return { success: true, record: updatedRecord };
    }),

  delete: privateProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      const clinicId = assertUserAndClinic(ctx);
      const existingRecord = await medicalRecordQueries.findById(input.id, clinicId);

      await medicalRecordQueries.deleteById(input.id, clinicId);

      revalidatePath('/medical-records');
      revalidatePath(`/patients/${existingRecord?.patientId}`);
      revalidatePath('/dashboard');

      return { success: true };
    }),

  getPatientMedicalRecords: privateProcedure
    .input(z.object({ patientId: z.string().uuid() }))
    .query(async ({ input, ctx }) => {
      const clinicId = assertUserAndClinic(ctx);
      const records = await medicalRecordQueries.findByPatient(input.patientId, clinicId);
      return { success: true, records };
    }),

  getMedicalRecord: privateProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input, ctx }) => {
      const clinicId = assertUserAndClinic(ctx);
      const record = await medicalRecordQueries.findById(input.id, clinicId);

      // Map flattened doctor/appointment fields to nested objects if needed
      return {
        success: true,
        record: record
          ? {
              ...record,
              doctor: {
                name: doctor.name,
                specialty: doctor.specialty,
              },
              appointment: { date: appointment.date },
            }
          : null,
      };
    }),

  searchMedicalRecords: privateProcedure
    .input(
      z.object({
        query: z.string().min(1),
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }),
    )
    .query(async ({ input, ctx }) => {
      const clinicId = assertUserAndClinic(ctx);
      const { records, totalCount } = await medicalRecordQueries.search(
        input.query,
        clinicId,
        input.page,
        input.limit,
      );

      return {
        success: true,
        records,
        pagination: {
          page: input.page,
          limit: input.limit,
          totalCount,
          totalPages: Math.ceil(totalCount / input.limit),
        },
      };
    }),

  getMedicalRecordsStats: privateProcedure.query(async ({ ctx }) => {
    const clinicId = assertUserAndClinic(ctx);
    const stats = await medicalRecordQueries.stats(clinicId);
    return { success: true, stats };
  }),
});
