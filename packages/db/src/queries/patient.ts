import type { InferInsertModel } from 'drizzle-orm';
import { eq } from 'drizzle-orm';

import db from '..';
import { patient } from '../schema';

export type NewPatient = InferInsertModel<typeof patient>;
export type UpdatePatient = Partial<NewPatient>;

export const patientQueries = {
  upsert: async (data: NewPatient) =>
    db
      .insert(patient)
      .values(data)
      .onConflictDoUpdate({
        target: [patient.id],
        set: data,
      })
      .returning(),

  findAllByClinic: async (clinicId: string) =>
    db.query.patient.findMany({
      where: (p, { eq }) => eq(p.clinicId, clinicId),
      orderBy: (p, { asc }) => [asc(p.firstName)],
    }),

  findById: async (id: string) =>
    db.query.patient.findFirst({ where: eq(patient.id, id) }),

  deleteById: async (id: string) => db.delete(patient).where(eq(patient.id, id)),
};
