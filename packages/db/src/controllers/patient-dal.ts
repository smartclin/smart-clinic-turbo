import type {
  PatientCreateInput,
  PatientFilter,
  PatientUpdateInput,
} from '@smart-clinic/shared';
import { and, count, eq, ilike, or, sql } from 'drizzle-orm';
import { patient } from '../schema';
import { BaseDAL } from './base-dal';

export class PatientDAL extends BaseDAL {
  async create(data: PatientCreateInput) {
    const [newPatient] = await this.database
      .insert(patient)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newPatient ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(patient.id, id), eq(patient.clinicId, clinicId))
      : eq(patient.id, id);

    const [foundPatient] = await this.database
      .select()
      .from(patient)
      .where(whereClause)
      .limit(1);

    return foundPatient ?? null;
  }

  async findByEmail(clinicId: string, email: string) {
    const [foundPatient] = await this.database
      .select()
      .from(patient)
      .where(and(eq(patient.clinicId, clinicId), eq(patient.email, email)))
      .limit(1);

    return foundPatient ?? null;
  }

  async findByClinic(clinicId: string, filter: PatientFilter = {}) {
    const { page = 1, limit = 20, search, isActive } = filter;

    const conditions: (ReturnType<typeof sql> | undefined)[] = [
      eq(patient.clinicId, clinicId),
    ];

    if (search) {
      conditions.push(
        or(
          ilike(patient.firstName, `%${search}%`),
          ilike(patient.lastName, `%${search}%`),
          ilike(patient.email, `%${search}%`),
          ilike(patient.phone, `%${search}%`),
        ),
      );
    }

    if (isActive !== undefined) {
      conditions.push(eq(patient.isActive, isActive));
    }

    const whereClause = and(
      ...conditions.filter((c): c is ReturnType<typeof sql> => c !== undefined),
    );

    const query = this.database.select().from(patient).where(whereClause).$dynamic();

    const patients = await this.withPagination(query, page, limit);

    const total = await this.database
      .select({ count: count() })
      .from(patient)
      .where(whereClause);

    const totalCount = total[0]?.count ?? 0;

    return {
      data: patients,
      meta: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async update(id: string, clinicId: string, data: PatientUpdateInput) {
    const [updatedPatient] = await this.database
      .update(patient)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(patient.id, id), eq(patient.clinicId, clinicId)))
      .returning();

    return updatedPatient ?? null;
  }

  async toggleActive(id: string, clinicId: string, isActive: boolean) {
    const [updatedPatient] = await this.database
      .update(patient)
      .set({
        isActive,
        updatedAt: new Date(),
      })
      .where(and(eq(patient.id, id), eq(patient.clinicId, clinicId)))
      .returning();

    return updatedPatient ?? null;
  }

  async getStats(clinicId: string) {
    const [total] = await this.database
      .select({ count: count() })
      .from(patient)
      .where(and(eq(patient.clinicId, clinicId), eq(patient.isActive, true)));

    const [newThisMonth] = await this.database
      .select({ count: count() })
      .from(patient)
      .where(
        and(
          eq(patient.clinicId, clinicId),
          eq(patient.isActive, true),
          sql`EXTRACT(MONTH FROM ${patient.createdAt}) = EXTRACT(MONTH FROM CURRENT_DATE)`,
          sql`EXTRACT(YEAR FROM ${patient.createdAt}) = EXTRACT(YEAR FROM CURRENT_DATE)`,
        ),
      );

    return {
      total: total?.count ?? 0,
      newThisMonth: newThisMonth?.count ?? 0,
    };
  }
}
