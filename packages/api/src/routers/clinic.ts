// src/server/api/routers/clinic.ts

import { db } from '@smart-clinic/db';
import {
  clinic as clinicsTable,
  usersToClinic as usersToClinicsTable,
} from '@smart-clinic/db/schema/index';
import { z } from 'zod';
import { createTRPCRouter, privateProcedure } from '../index';

export const clinicRouter = createTRPCRouter({
  createClinic: privateProcedure
    .input(
      z.object({
        name: z.string().min(1, 'Clinic name is required'),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // ctx.user comes from privateProcedure, already authenticated

      // 1️⃣ Create the clinic
      const [clinic] = await db
        .insert(clinicsTable)
        .values({ name: input.name })
        .returning();

      // 2️⃣ Link the user to the clinic
      await db.insert(usersToClinicsTable).values({
        userId: ctx.user?.id ?? '',
        role: 'patient',
        clinicId: ctx.user?.clinic?.id ?? '',
      });

      // 3️⃣ Return the created clinic
      return { clinic };
    }),
});
