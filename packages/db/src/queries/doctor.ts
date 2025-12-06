import { eq } from 'drizzle-orm';

import db from '..';
import { doctor } from '../schema';

export const doctorQueries = {
  findById: (id: string) => db.query.doctor.findFirst({ where: eq(doctor.id, id) }),

  findByClinic: (clinicId: string) =>
    db.query.doctor.findMany({
      where: eq(doctor.clinicId, clinicId),
      orderBy: doctor.name,
    }),

  upsert: async (data: {
    id?: string;
    name: string;
    email: string;
    specialty: string;
    availableFromTime: string;
    availableToTime: string;
    availableFromWeekDay: number;
    availableToWeekDay: number;
    appointmentPrice: number;
    clinicId: string;
    avatarImageUrl?: string;
  }) => {
    await db
      .insert(doctor)
      .values({
        name: data.name,
        email: data.email,
        specialty: data.specialty,
        availableFromTime: data.availableFromTime,
        availableToTime: data.availableToTime,
        availableFromWeekDay: data.availableFromWeekDay,
        availableToWeekDay: data.availableToWeekDay,
        appointmentPrice: data.appointmentPrice,
        clinicId: data.clinicId,
        avatarImageUrl: data.avatarImageUrl,
        id: data.id, // only include if your schema allows overriding ID
      })
      .onConflictDoUpdate({
        target: [doctor.id],
        set: {
          name: data.name,
          specialty: data.specialty,
          availableFromTime: data.availableFromTime,
          availableToTime: data.availableToTime,
          availableFromWeekDay: data.availableFromWeekDay,
          availableToWeekDay: data.availableToWeekDay,
          appointmentPrice: data.appointmentPrice,
          avatarImageUrl: data.avatarImageUrl,
        },
      });
  },

  deleteById: (id: string) => db.delete(doctor).where(eq(doctor.id, id)),
};
