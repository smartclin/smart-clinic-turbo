import type {
  MedicalRecordCreateInput,
  MedicalRecordUpdateInput,
} from '@smart-clinic/shared';
import { and, count, desc, eq, ilike } from 'drizzle-orm';

import { medicalRecord } from '../schema';
import { BaseDAL } from './base-dal';

export class MedicalRecordDAL extends BaseDAL {
  async create(data: MedicalRecordCreateInput) {
    const [newRecord] = await this.database
      .insert(medicalRecord)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return newRecord ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(medicalRecord.id, id), eq(medicalRecord.clinicId, clinicId))
      : eq(medicalRecord.id, id);

    const [foundRecord] = await this.database
      .select()
      .from(medicalRecord)
      .where(whereClause)
      .limit(1);

    return foundRecord ?? null;
  }

  async findByPatient(patientId: string, page = 1, limit = 20) {
    const query = this.database
      .select()
      .from(medicalRecord)
      .where(eq(medicalRecord.patientId, patientId))
      .orderBy(desc(medicalRecord.encounterDate))
      .$dynamic();

    const records = await this.withPagination(query, page, limit);
    const total = await this.database
      .select({ count: count() })
      .from(medicalRecord)
      .where(eq(medicalRecord.patientId, patientId));

    return {
      data: records,
      meta: {
        total: total[0]?.count ?? 0,
        page,
        limit,
        totalPages: Math.ceil((total[0]?.count ?? 0) / limit),
      },
    };
  }

  async findByAppointment(appointmentId: string) {
    return await this.database
      .select()
      .from(medicalRecord)
      .where(eq(medicalRecord.appointmentId, appointmentId));
  }

  async update(id: string, clinicId: string, data: MedicalRecordUpdateInput) {
    const [updatedRecord] = await this.database
      .update(medicalRecord)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(medicalRecord.id, id), eq(medicalRecord.clinicId, clinicId)))
      .returning();

    return updatedRecord ?? null;
  }

  async signOff(id: string, clinicId: string) {
    const [updatedRecord] = await this.database
      .update(medicalRecord)
      .set({
        updatedAt: new Date(),
      })
      .where(and(eq(medicalRecord.id, id), eq(medicalRecord.clinicId, clinicId)))
      .returning();

    return updatedRecord ?? null;
  }

  async searchByDiagnosis(clinicId: string, diagnosis: string, page = 1, limit = 20) {
    const query = this.database
      .select()
      .from(medicalRecord)
      .where(
        and(
          eq(medicalRecord.clinicId, clinicId),
          ilike(medicalRecord.diagnosis, `%${diagnosis}%`),
        ),
      )
      .orderBy(desc(medicalRecord.encounterDate))
      .$dynamic();

    const records = await this.withPagination(query, page, limit);
    const total = await this.database
      .select({ count: count() })
      .from(medicalRecord)
      .where(
        and(
          eq(medicalRecord.clinicId, clinicId),
          ilike(medicalRecord.diagnosis, `%${diagnosis}%`),
        ),
      );

    return {
      data: records,
      meta: {
        total: total[0]?.count ?? 0,
        page,
        limit,
        totalPages: Math.ceil((total[0]?.count ?? 0) / limit),
      },
    };
  }
}
