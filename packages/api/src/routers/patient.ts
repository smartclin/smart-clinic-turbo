import { patientQueries } from '@smart-clinic/db/queries/patient';
import { patientCreateSchema } from '@smart-clinic/shared';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createTRPCRouter, privateProcedure } from '../index';

export const patientRouter = createTRPCRouter({
  upsert: privateProcedure.input(patientCreateSchema).mutation(async ({ input, ctx }) => {
    const clinicId = ctx.user?.clinic?.id ?? '';
    await patientQueries.upsert({ ...input, clinicId });

    revalidatePath('/patients');

    return { success: true };
  }),

  getAll: privateProcedure.query(async ({ ctx }) => {
    const clinicId = ctx.user?.clinic?.id ?? '';
    const patients = await patientQueries.findAllByClinic(clinicId);
    return { success: true, patients };
  }),

  delete: privateProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      const patient = await patientQueries.findById(input.id);

      if (!patient || patient.clinicId !== ctx.user?.clinic?.id) {
        throw new Error('Patient not found');
      }

      await patientQueries.deleteById(input.id);
      revalidatePath('/patients');

      return { success: true, message: 'Patient deleted successfully' };
    }),
});
