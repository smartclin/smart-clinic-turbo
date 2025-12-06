import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import {
  and,
  desc,
  eq,
  type InferInsertModel,
  type InferSelectModel,
  like,
  or,
  sql,
} from 'drizzle-orm';

import db from '..';
import { appointment, doctor, medicalRecord, patient } from '../schema';

type NewMedicalRecord = InferInsertModel<typeof medicalRecord>;
type UpdateMedicalRecord = Partial<NewMedicalRecord>;

// Flattened for Drizzle type safety
export type PatientRecordHistory = InferSelectModel<typeof medicalRecord> & {
  doctorName: string | null;
  doctorSpecialty: string | null;
  appointmentDate: Date | null;
};

export const medicalRecordQueries = {
  create: async (data: NewMedicalRecord) =>
    db.insert(medicalRecord).values(data).returning(),

  update: async (id: string, clinicId: string, data: UpdateMedicalRecord) =>
    db
      .update(medicalRecord)
      .set(data)
      .where(and(eq(medicalRecord.id, id), eq(medicalRecord.clinicId, clinicId)))
      .returning(),

  deleteById: async (id: string, clinicId: string) =>
    db
      .delete(medicalRecord)
      .where(and(eq(medicalRecord.id, id), eq(medicalRecord.clinicId, clinicId))),

  findById: async (id: string, clinicId: string) =>
    db
      .select()
      .from(medicalRecord)
      .where(and(eq(medicalRecord.id, id), eq(medicalRecord.clinicId, clinicId)))
      .then((rows) => rows[0] as InferSelectModel<typeof medicalRecord> | undefined),

  findByPatient: async (
    patientId: string,
    clinicId: string,
  ): Promise<PatientRecordHistory[]> => {
    const records = await db
      .select({
        // 🌟 FIX 1: Selecting all columns from medicalRecord to match InferSelectModel 🌟
        id: medicalRecord.id,
        patientId: medicalRecord.patientId,
        appointmentId: medicalRecord.appointmentId,
        doctorId: medicalRecord.doctorId,
        clinicId: medicalRecord.clinicId,
        diagnosis: medicalRecord.diagnosis,
        symptoms: medicalRecord.symptoms,
        treatment: medicalRecord.treatment,
        medications: medicalRecord.medications,

        // These are the new fields you added to the schema, now selected here:
        encounterDate: medicalRecord.encounterDate,
        subjective: medicalRecord.subjective,
        objective: medicalRecord.objective,
        assessment: medicalRecord.assessment,
        plan: medicalRecord.plan,

        notes: medicalRecord.notes,
        attachments: medicalRecord.attachments,
        followUpDate: medicalRecord.followUpDate,
        createdAt: medicalRecord.createdAt,
        updatedAt: medicalRecord.updatedAt,

        // Joined fields
        doctorName: doctor.name,
        doctorSpecialty: doctor.specialty,
        appointmentDate: appointment.date,
      })
      .from(medicalRecord)
      .leftJoin(doctor, eq(medicalRecord.doctorId, doctor.id))
      .leftJoin(appointment, eq(medicalRecord.appointmentId, appointment.id))
      .where(
        and(eq(medicalRecord.patientId, patientId), eq(medicalRecord.clinicId, clinicId)),
      )
      .orderBy(desc(medicalRecord.createdAt));

    return records as PatientRecordHistory[]; // Added cast to ensure correct return type
  },

  search: async (query: string, clinicId: string, page: number, limit: number) => {
    const offset = (page - 1) * limit;
    const whereClause = and(
      eq(medicalRecord.clinicId, clinicId),
      or(
        like(medicalRecord.diagnosis, `%${query}%`),
        like(medicalRecord.symptoms, `%${query}%`),
        like(medicalRecord.medications, `%${query}%`),
      ),
    );

    const records = await db
      .select({
        id: medicalRecord.id,
        patientId: medicalRecord.patientId,
        diagnosis: medicalRecord.diagnosis,
        symptoms: medicalRecord.symptoms,
        medications: medicalRecord.medications,
        createdAt: medicalRecord.createdAt,
        doctorName: doctor.name,
        doctorSpecialty: doctor.specialty,
        // 🌟 FIX 2: Corrected column access for patient name 🌟
        patientName: sql<string>`${patient.firstName} || ' ' || ${patient.lastName}`.as(
          'patientName',
        ),
      })
      .from(medicalRecord)
      .leftJoin(doctor, eq(medicalRecord.doctorId, doctor.id))
      .leftJoin(patient, eq(medicalRecord.patientId, patient.id))
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(desc(medicalRecord.createdAt));

    const totalCount = Number(
      (
        await db
          .select({ count: sql<number>`count(*)` })
          .from(medicalRecord)
          .where(whereClause)
      )[0]?.count ?? 0,
    );

    return { records, totalCount };
  },

  stats: async (clinicId: string) => {
    const totalRecords = Number(
      (
        await db
          .select({ count: sql<number>`count(*)` })
          .from(medicalRecord)
          .where(eq(medicalRecord.clinicId, clinicId))
      )[0]?.count ?? 0,
    );

    const recordsByMonth = await db
      .select({
        month: sql<string>`to_char(${medicalRecord.createdAt}, 'YYYY-MM')`.as('month'),
        count: sql<number>`count(*)`.as('count'),
      })
      .from(medicalRecord)
      .where(eq(medicalRecord.clinicId, clinicId))
      .groupBy(sql`to_char(${medicalRecord.createdAt}, 'YYYY-MM')`)
      .orderBy(sql`to_char(${medicalRecord.createdAt}, 'YYYY-MM')`);

    const commonDiagnoses = await db
      .select({
        diagnosis: medicalRecord.diagnosis,
        count: sql<number>`count(*)`.as('count'),
      })
      .from(medicalRecord)
      .where(eq(medicalRecord.clinicId, clinicId))
      .groupBy(medicalRecord.diagnosis)
      .orderBy(sql`count(*) desc`)
      .limit(10);

    return { totalRecords, recordsByMonth, commonDiagnoses };
  },

  nowInEgyptFormatted: (): string => {
    const egyptTime = toZonedTime(new Date(), 'Africa/Cairo');
    return format(egyptTime, 'yyyy-MM-dd HH:mm:ss XXX');
  },
};
