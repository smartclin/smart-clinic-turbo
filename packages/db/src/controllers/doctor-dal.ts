import type { DoctorCreateInput, DoctorUpdateInput } from '@smart-clinic/shared';
import { and, count, eq, ilike, or } from 'drizzle-orm';

import { doctor } from '../schema';
import { BaseDAL } from './base-dal';

export class DoctorDAL extends BaseDAL {
  async create(data: DoctorCreateInput) {
    const [newDoctor] = await this.database
      .insert(doctor)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newDoctor ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(doctor.id, id), eq(doctor.clinicId, clinicId))
      : eq(doctor.id, id);

    const [foundDoctor] = await this.database
      .select()
      .from(doctor)
      .where(whereClause)
      .limit(1);

    return foundDoctor ?? null;
  }

  async findByClinic(clinicId: string, page = 1, limit = 20, includeInactive = false) {
    const whereClause = includeInactive
      ? eq(doctor.clinicId, clinicId)
      : and(eq(doctor.clinicId, clinicId), eq(doctor.isActive, true));

    const query = this.database.select().from(doctor).where(whereClause).$dynamic();
    const doctors = await this.withPagination(query, page, limit);
    const total = await this.database
      .select({ count: count() })
      .from(doctor)
      .where(whereClause);

    return {
      data: doctors,
      meta: {
        total: total[0]?.count ?? 0,
        page,
        limit,
        totalPages: Math.ceil((total[0]?.count ?? 0) / limit),
      },
    };
  }

  async update(id: string, clinicId: string, data: DoctorUpdateInput) {
    const [updatedDoctor] = await this.database
      .update(doctor)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(doctor.id, id), eq(doctor.clinicId, clinicId)))
      .returning();

    return updatedDoctor ?? null;
  }

  async toggleActive(id: string, clinicId: string, isActive: boolean) {
    const [updatedDoctor] = await this.database
      .update(doctor)
      .set({
        isActive,
        updatedAt: new Date(),
      })
      .where(and(eq(doctor.id, id), eq(doctor.clinicId, clinicId)))
      .returning();

    return updatedDoctor ?? null;
  }

  async findBySpecialty(clinicId: string, specialty: string) {
    return await this.database
      .select()
      .from(doctor)
      .where(
        and(
          eq(doctor.clinicId, clinicId),
          eq(doctor.specialty, specialty),
          eq(doctor.isActive, true),
        ),
      );
  }

  async searchByName(clinicId: string, name: string) {
    return await this.database
      .select()
      .from(doctor)
      .where(
        and(
          eq(doctor.clinicId, clinicId),
          or(ilike(doctor.name, `%${name}%`), ilike(doctor.email, `%${name}%`)),
          eq(doctor.isActive, true),
        ),
      );
  }
}
