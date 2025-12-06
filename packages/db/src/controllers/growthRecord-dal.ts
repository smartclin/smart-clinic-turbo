import type {
  GrowthRecordCreateInput,
  GrowthRecordUpdateInput,
} from '@smart-clinic/shared';
import { and, desc, eq, sql } from 'drizzle-orm';

import { growthRecord } from '../schema';
import { BaseDAL } from './base-dal';

export class GrowthRecordDAL extends BaseDAL {
  async create(data: GrowthRecordCreateInput) {
    const [newGrowth] = await this.database
      .insert(growthRecord)
      .values({
        ...data,
        notes: data.notes ?? '',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newGrowth ?? null;
  }
  async update(id: string, data: GrowthRecordUpdateInput) {
    const [updatedGrowth] = await this.database
      .update(growthRecord)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(growthRecord.id, id))
      .returning();

    return updatedGrowth ?? null;
  }

  async delete(id: string) {
    const [deletedGrowth] = await this.database
      .delete(growthRecord)
      .where(eq(growthRecord.id, id))
      .returning();

    return deletedGrowth ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(growthRecord.id, id), eq(growthRecord.clinicId, clinicId))
      : eq(growthRecord.id, id);

    const [foundGrowth] = await this.database
      .select()
      .from(growthRecord)
      .where(whereClause)
      .limit(1);

    return foundGrowth ?? null;
  }

  async findByPatient(patientId: string) {
    return await this.database
      .select()
      .from(growthRecord)
      .where(eq(growthRecord.patientId, patientId))
      .orderBy(growthRecord.dateRecorded);
  }

  async getLatestGrowthRecord(patientId: string) {
    const [latestRecord] = await this.database
      .select()
      .from(growthRecord)
      .where(eq(growthRecord.patientId, patientId))
      .orderBy(desc(growthRecord.dateRecorded))
      .limit(1);

    return latestRecord ?? null;
  }

  async getGrowthPercentiles(
    patientId: string,
    measurement: 'height' | 'weight' | 'headCircumference',
  ) {
    const fieldMap = {
      height: growthRecord.heightPercentile,
      weight: growthRecord.weightPercentile,
      headCircumference: growthRecord.headCircumferencePercentile,
    };

    return await this.database
      .select({
        ageMonths: growthRecord.patientAgeMonths,
        percentile: fieldMap[measurement],
      })
      .from(growthRecord)
      .where(
        and(
          eq(growthRecord.patientId, patientId),
          sql`${fieldMap[measurement]} IS NOT NULL`,
        ),
      )
      .orderBy(growthRecord.patientAgeMonths);
  }
  async getGrowthChartData(patientId: string) {
    return await this.database
      .select({
        dateRecorded: growthRecord.dateRecorded,
        ageMonths: growthRecord.patientAgeMonths,
        heightCm: growthRecord.heightCm,
        weightKg: growthRecord.weightKg,
        headCircumferenceCm: growthRecord.headCircumferenceCm,
        heightPercentile: growthRecord.heightPercentile,
        weightPercentile: growthRecord.weightPercentile,
        headCircumferencePercentile: growthRecord.headCircumferencePercentile,
        bmiPercentile: growthRecord.bmiPercentile,
        heightZScore: growthRecord.heightZScore,
        weightZScore: growthRecord.weightZScore,
        bmiZScore: growthRecord.bmiZScore,
      })
      .from(growthRecord)
      .where(eq(growthRecord.patientId, patientId))
      .orderBy(growthRecord.dateRecorded);
  }

  async findByPatientAndDateRange(patientId: string, startDate: Date, endDate: Date) {
    return await this.database
      .select()
      .from(growthRecord)
      .where(
        and(
          eq(growthRecord.patientId, patientId),
          sql`${growthRecord.dateRecorded} >= ${startDate}`,
          sql`${growthRecord.dateRecorded} <= ${endDate}`,
        ),
      )
      .orderBy(growthRecord.dateRecorded);
  }
}
