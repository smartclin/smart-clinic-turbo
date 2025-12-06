import { doctorQueries } from '@smart-clinic/db/queries/doctor';
import { upsertDoctorSchema } from '@smart-clinic/shared/schema';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createTRPCRouter, privateProcedure } from '../index';

export const doctorRouter = createTRPCRouter({
  // Upsert doctor
  upsert: privateProcedure.input(upsertDoctorSchema).mutation(async ({ input, ctx }) => {
    const clinicId = ctx.user?.clinic?.id;
    if (!clinicId) {
      throw new Error('User has no assigned clinic');
    }

    await doctorQueries.upsert({ ...input, clinicId });

    revalidatePath('/doctors');

    return { success: true, message: 'Doctor upserted successfully' };
  }),

  // Delete doctor
  delete: privateProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      const doctor = await doctorQueries.findById(input.id);

      if (!doctor || doctor.clinicId !== ctx.user?.clinic?.id) {
        throw new Error('Doctor not found');
      }

      await doctorQueries.deleteById(input.id);

      revalidatePath('/doctors');

      return { success: true, message: 'Doctor deleted successfully' };
    }),

  // List doctors for current clinic
  list: privateProcedure.query(async ({ ctx }) => {
    const clinicId = ctx.user?.clinic?.id;
    if (!clinicId) {
      throw new Error('User has no assigned clinic');
    }

    return await doctorQueries.findByClinic(clinicId);
  }),

  // Get doctor by ID
  getById: privateProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input, ctx }) => {
      const doctor = await doctorQueries.findById(input.id);

      if (!doctor || doctor.clinicId !== ctx.user?.clinic?.id) {
        throw new Error('Doctor not found');
      }

      return doctor;
    }),
});
