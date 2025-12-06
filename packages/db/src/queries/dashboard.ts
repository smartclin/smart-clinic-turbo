import { endOfDay, startOfDay } from 'date-fns';
import { and, count, desc, eq, gte, lte, sql, sum } from 'drizzle-orm';
import db from '..';
import { appointment, doctor, medicalRecord, patient } from '../schema';

export interface DashboardStats {
  totalRevenue: number;
  totalAppointments: number;
  totalPatients: number;
  totalDoctors: number;
}

export const dashboardQueries = {
  totalRevenue: async (clinicId: string, from: Date, to: Date) => {
    const res = await db
      .select({ total: sum(appointment.appointmentPrice) })
      .from(appointment)
      .where(
        and(
          eq(appointment.clinicId, clinicId),
          gte(appointment.date, from),
          lte(appointment.date, to),
        ),
      );

    return Number(res[0]?.total ?? 0);
  },

  totalAppointments: async (clinicId: string, from: Date, to: Date) => {
    const res = await db
      .select({ total: count() })
      .from(appointment)
      .where(
        and(
          eq(appointment.clinicId, clinicId),
          gte(appointment.date, from),
          lte(appointment.date, to),
        ),
      );
    return Number(res[0]?.total ?? 0);
  },

  totalPatients: async (clinicId: string) => {
    const res = await db
      .select({ total: count() })
      .from(patient)
      .where(eq(patient.clinicId, clinicId));
    return Number(res[0]?.total ?? 0);
  },

  totalDoctors: async (clinicId: string) => {
    const res = await db
      .select({ total: count() })
      .from(doctor)
      .where(eq(doctor.clinicId, clinicId));
    return Number(res[0]?.total ?? 0);
  },

  todayAppointments: (clinicId: string, today: Date) =>
    db.query.appointment.findMany({
      where: and(
        eq(appointment.clinicId, clinicId),
        gte(appointment.date, startOfDay(today)),
        lte(appointment.date, endOfDay(today)),
      ),
      with: { patient: true, doctor: true },
    }),

  recentMedicalRecords: (clinicId: string) =>
    db.query.medicalRecord.findMany({
      where: eq(medicalRecord.clinicId, clinicId),
      with: {
        patient: {
          columns: { id: true, firstName: true, lastName: true, email: true },
        },
        doctor: { columns: { name: true, specialty: true } },
        appointment: { columns: { id: true, date: true } },
      },
      orderBy: [desc(medicalRecord.createdAt)],
      limit: 5,
    }),

  medicalRecordsStats: async (clinicId: string) => {
    const res = await db
      .select({
        totalRecords: sql<number>`count(*)`,
        recordsThisMonth: sql<number>`
          count(*) filter (where ${medicalRecord.createdAt} >= date_trunc('month', current_date))
        `,
        commonDiagnosis: sql<string>`
          (array_agg(${medicalRecord.diagnosis} order by count(*) desc))[1]
        `,
        recordsTrend: sql<number>`
          round(
            (count(*) filter (where ${medicalRecord.createdAt} >= date_trunc('month', current_date))::decimal /
            nullif(count(*) filter (where ${medicalRecord.createdAt} >= date_trunc('month', current_date - interval '1 month')), 0) * 100) - 100,
            1
          )
        `,
      })
      .from(medicalRecord)
      .where(eq(medicalRecord.clinicId, clinicId));

    return res[0];
  },
  topDoctors: async (clinicId: string, from: Date, to: Date) =>
    db
      .select({
        id: doctor.id,
        doctorId: doctor.id,
        name: doctor.name,
        specialty: doctor.specialty,
        totalAppointments: sql<number>`count(*)`,
      })
      .from(appointment)
      .innerJoin(doctor, eq(doctor.id, appointment.doctorId))
      .where(
        and(
          eq(appointment.clinicId, clinicId),
          gte(appointment.date, from),
          lte(appointment.date, to),
        ),
      )
      .groupBy(sql`${doctor.id}, ${doctor.name}, ${doctor.specialty}`)
      .orderBy(desc(sql`count(*)`))
      .limit(5),

  topSpecialties: async (clinicId: string, from: Date, to: Date) =>
    db
      .select({
        specialty: doctor.specialty,
        totalAppointments: sql<number>`count(*)`,
      })
      .from(appointment)
      .innerJoin(doctor, eq(doctor.id, appointment.doctorId))
      .where(
        and(
          eq(appointment.clinicId, clinicId),
          gte(appointment.date, from),
          lte(appointment.date, to),
        ),
      )
      .groupBy(sql`${doctor.specialty}`)
      .orderBy(desc(sql`count(*)`))
      .limit(5),

  dailyAppointmentsData: async (clinicId: string, from: Date, to: Date) => {
    // Returns appointment count per day
    const res = await db
      .select({
        date: sql<Date>`date_trunc('day', ${appointment.date})`,
        total: count(),
      })
      .from(appointment)
      .where(
        and(
          eq(appointment.clinicId, clinicId),
          gte(appointment.date, from),
          lte(appointment.date, to),
        ),
      )
      .groupBy(sql`date_trunc('day', ${appointment.date})`)
      .orderBy(sql`date_trunc('day', ${appointment.date})`);

    return res;
  },
};
