import type { VitalsRecordCreateInput } from '@smart-clinic/shared';
import { and, desc, eq, sql } from 'drizzle-orm';

import { vitalsRecord } from '../schema';
import { BaseDAL } from './base-dal';

// ----------------------------------------------------------------------
// 🚨 FIX 1: Use 'columns' property instead of '$columns'
// This is the correct way to get the map of column objects in older Drizzle versions.
// ----------------------------------------------------------------------
type VitalsColumnKey = keyof typeof vitalsRecord.$inferSelect;
export class VitalsRecordDAL extends BaseDAL {
  async create(data: VitalsRecordCreateInput) {
    const [newVitals] = await this.database
      .insert(vitalsRecord)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newVitals ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(vitalsRecord.id, id), eq(vitalsRecord.clinicId, clinicId))
      : eq(vitalsRecord.id, id);

    const [foundVitals] = await this.database
      .select()
      .from(vitalsRecord)
      .where(whereClause)
      .limit(1);

    return foundVitals ?? null;
  }

  async findByPatient(patientId: string, limit = 50) {
    return await this.database
      .select()
      .from(vitalsRecord)
      .where(eq(vitalsRecord.patientId, patientId))
      .orderBy(desc(vitalsRecord.recordedAt))
      .limit(limit);
  }

  async findByAppointment(appointmentId: string) {
    return await this.database
      .select()
      .from(vitalsRecord)
      .where(eq(vitalsRecord.appointmentId, appointmentId));
  }

  async getRecentVitals(patientId: string, limit = 10) {
    return await this.database
      .select()
      .from(vitalsRecord)
      .where(eq(vitalsRecord.patientId, patientId))
      .orderBy(desc(vitalsRecord.recordedAt))
      .limit(limit);
  }

  // 🚨 FIX 2: Use the new VitalsColumnKey type for 'measurement' parameter
  async getVitalsTrend(
    patientId: string,
    measurement: VitalsColumnKey, // 👈 FIXED
    days = 30,
  ) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    // Now indexing works correctly
    const measurementColumn = vitalsRecord[measurement];

    return await this.database
      .select({
        date: vitalsRecord.recordedAt,
        value: measurementColumn,
      })
      .from(vitalsRecord)
      .where(
        and(
          eq(vitalsRecord.patientId, patientId),
          sql`${vitalsRecord.recordedAt} >= ${cutoffDate}`,
          sql`${measurementColumn} IS NOT NULL`,
        ),
      )
      .orderBy(vitalsRecord.recordedAt);
  }
}
