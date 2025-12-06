import type {
  ImmunizationCreateInput,
  ImmunizationUpdateInput,
} from '@smart-clinic/shared';
import { and, desc, eq, or, sql } from 'drizzle-orm';

import { immunization } from '../schema';
import { BaseDAL } from './base-dal';

export class ImmunizationDAL extends BaseDAL {
  async create(data: ImmunizationCreateInput) {
    const [newImmunization] = await this.database
      .insert(immunization)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newImmunization ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(immunization.id, id), eq(immunization.clinicId, clinicId))
      : eq(immunization.id, id);

    const [foundImmunization] = await this.database
      .select()
      .from(immunization)
      .where(whereClause)
      .limit(1);

    return foundImmunization ?? null;
  }

  async findByPatient(patientId: string) {
    return await this.database
      .select()
      .from(immunization)
      .where(eq(immunization.patientId, patientId))
      .orderBy(desc(immunization.dateAdministered));
  }

  async findByVaccineName(patientId: string, vaccineName: string) {
    return await this.database
      .select()
      .from(immunization)
      .where(
        and(
          eq(immunization.patientId, patientId),
          eq(immunization.vaccineName, vaccineName),
        ),
      )
      .orderBy(desc(immunization.dateAdministered));
  }

  async update(id: string, clinicId: string, data: ImmunizationUpdateInput) {
    const [updatedImmunization] = await this.database
      .update(immunization)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(immunization.id, id), eq(immunization.clinicId, clinicId)))
      .returning();

    return updatedImmunization ?? null;
  }

  async getUpcomingImmunizations(clinicId: string, days = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);

    return await this.database
      .select()
      .from(immunization)
      .where(
        and(
          eq(immunization.clinicId, clinicId),
          eq(immunization.status, 'scheduled'),
          sql`${immunization.dateAdministered} <= ${cutoffDate}`,
        ),
      )
      .orderBy(immunization.dateAdministered);
  }

  async getImmunizationStatus(patientId: string) {
    const immunizations = await this.database
      .select()
      .from(immunization)
      .where(eq(immunization.patientId, patientId));

    const stats = {
      administered: 0,
      scheduled: 0,
      missed: 0,
      total: immunizations.length,
    };

    for (const imm of immunizations) {
      if (imm.status === 'administered') {
        stats.administered += 1;
      } else if (imm.status === 'scheduled') {
        stats.scheduled += 1;
      } else if (imm.status === 'missed') {
        stats.missed += 1;
      }
    }

    return stats;
  }

  async getDueImmunizations(patientId: string, fromDate: Date = new Date()) {
    return await this.database
      .select()
      .from(immunization)
      .where(
        and(
          eq(immunization.patientId, patientId),
          or(
            eq(immunization.status, 'scheduled'),
            and(
              eq(immunization.status, 'administered'),
              sql`${immunization.nextDueDate} IS NOT NULL`,
              sql`${immunization.nextDueDate} <= ${fromDate}`,
            ),
          ),
        ),
      )
      .orderBy(immunization.dateAdministered);
  }
}
