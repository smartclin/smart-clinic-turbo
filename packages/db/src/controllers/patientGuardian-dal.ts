import type {
  PatientGuardianCreateInput,
  PatientGuardianUpdateInput,
} from '@smart-clinic/shared';
import { and, desc, eq } from 'drizzle-orm';

import { patientGuardian } from '../schema';
import { BaseDAL } from './base-dal';

export class PatientGuardianDAL extends BaseDAL {
  async create(data: PatientGuardianCreateInput) {
    const [newGuardian] = await this.database
      .insert(patientGuardian)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newGuardian ?? null;
  }

  async findById(id: string) {
    const [foundGuardian] = await this.database
      .select()
      .from(patientGuardian)
      .where(eq(patientGuardian.id, id))
      .limit(1);

    return foundGuardian ?? null;
  }

  async findByPatient(patientId: string) {
    return await this.database
      .select()
      .from(patientGuardian)
      .where(eq(patientGuardian.patientId, patientId))
      .orderBy(desc(patientGuardian.isPrimary), patientGuardian.lastName);
  }

  async update(id: string, data: PatientGuardianUpdateInput) {
    const [updatedGuardian] = await this.database
      .update(patientGuardian)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(patientGuardian.id, id))
      .returning();

    return updatedGuardian ?? null;
  }

  async delete(id: string) {
    const [deletedGuardian] = await this.database
      .delete(patientGuardian)
      .where(eq(patientGuardian.id, id))
      .returning();

    return deletedGuardian ?? null;
  }

  async setPrimaryGuardian(patientId: string, guardianId: string) {
    // First, set all guardians to non-primary
    await this.database
      .update(patientGuardian)
      .set({ isPrimary: false, updatedAt: new Date() })
      .where(eq(patientGuardian.patientId, patientId));

    // Then set the specified guardian as primary
    const [updatedGuardian] = await this.database
      .update(patientGuardian)
      .set({ isPrimary: true, updatedAt: new Date() })
      .where(
        and(eq(patientGuardian.id, guardianId), eq(patientGuardian.patientId, patientId)),
      )
      .returning();

    return updatedGuardian ?? null;
  }

  async getPrimaryGuardian(patientId: string) {
    const [primaryGuardian] = await this.database
      .select()
      .from(patientGuardian)
      .where(
        and(
          eq(patientGuardian.patientId, patientId),
          eq(patientGuardian.isPrimary, true),
        ),
      )
      .limit(1);

    return primaryGuardian ?? null;
  }

  async getEmergencyContacts(patientId: string) {
    return await this.database
      .select()
      .from(patientGuardian)
      .where(
        and(
          eq(patientGuardian.patientId, patientId),
          eq(patientGuardian.emergencyContact, true),
        ),
      );
  }
}
