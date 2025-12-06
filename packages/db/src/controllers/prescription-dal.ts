import type {
  PrescriptionCreateInput,
  PrescriptionUpdateInput,
} from '@smart-clinic/shared';
import { and, desc, eq, ilike, sql } from 'drizzle-orm';

import { prescription } from '../schema';
import { BaseDAL } from './base-dal';

export class PrescriptionDAL extends BaseDAL {
  async create(data: PrescriptionCreateInput) {
    const [newPrescription] = await this.database
      .insert(prescription)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newPrescription ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(prescription.id, id), eq(prescription.clinicId, clinicId))
      : eq(prescription.id, id);

    const [foundPrescription] = await this.database
      .select()
      .from(prescription)
      .where(whereClause)
      .limit(1);

    return foundPrescription ?? null;
  }

  async findByPatient(
    patientId: string,
    status?: 'active' | 'completed' | 'cancelled' | 'expired',
  ) {
    const conditions: (ReturnType<typeof sql> | undefined)[] = [
      eq(prescription.patientId, patientId),
    ];

    if (status) {
      conditions.push(eq(prescription.status, status));
    }

    const whereClause = and(
      ...conditions.filter((c): c is ReturnType<typeof sql> => c !== undefined),
    );

    return await this.database
      .select()
      .from(prescription)
      .where(whereClause)
      .orderBy(desc(prescription.datePrescribed));
  }

  async update(id: string, clinicId: string, data: PrescriptionUpdateInput) {
    const [updatedPrescription] = await this.database
      .update(prescription)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(prescription.id, id), eq(prescription.clinicId, clinicId)))
      .returning();

    return updatedPrescription ?? null;
  }

  async updateStatus(
    id: string,
    clinicId: string,
    status: PrescriptionUpdateInput['status'],
  ) {
    const [updatedPrescription] = await this.database
      .update(prescription)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(and(eq(prescription.id, id), eq(prescription.clinicId, clinicId)))
      .returning();

    return updatedPrescription ?? null;
  }

  async getActivePrescriptions(patientId: string) {
    return await this.database
      .select()
      .from(prescription)
      .where(
        and(
          eq(prescription.patientId, patientId),
          eq(prescription.status, 'active'),
          sql`${prescription.endDate} IS NULL OR ${prescription.endDate} >= CURRENT_DATE`,
        ),
      )
      .orderBy(prescription.datePrescribed);
  }

  async getPrescriptionsByMedication(clinicId: string, medicationName: string) {
    return await this.database
      .select()
      .from(prescription)
      .where(
        and(
          eq(prescription.clinicId, clinicId),
          ilike(prescription.medicationName, `%${medicationName}%`),
        ),
      )
      .orderBy(desc(prescription.datePrescribed));
  }

  async getControlledSubstances(clinicId: string) {
    return await this.database
      .select()
      .from(prescription)
      .where(
        and(
          eq(prescription.clinicId, clinicId),
          eq(prescription.isControlledSubstance, true),
          eq(prescription.status, 'active'),
        ),
      )
      .orderBy(desc(prescription.datePrescribed));
  }
}
