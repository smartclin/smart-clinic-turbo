import type { ClinicCreateInput, ClinicUpdateInput } from '@smart-clinic/shared';
import { count, eq, ilike } from 'drizzle-orm';

import { clinic } from '../schema';
import { BaseDAL } from './base-dal';

export class ClinicDAL extends BaseDAL {
  async create(data: ClinicCreateInput) {
    const [newClinic] = await this.database
      .insert(clinic)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newClinic ?? null;
  }

  async findById(id: string) {
    const [foundClinic] = await this.database
      .select()
      .from(clinic)
      .where(eq(clinic.id, id))
      .limit(1);

    return foundClinic ?? null;
  }

  async findAll(page = 1, limit = 20) {
    const query = this.database.select().from(clinic).$dynamic();
    const clinics = await this.withPagination(query, page, limit);
    const total = await this.database.select({ count: count() }).from(clinic);

    return {
      data: clinics,
      meta: {
        total: total[0]?.count ?? 0,
        page,
        limit,
        totalPages: Math.ceil((total[0]?.count ?? 0) / limit),
      },
    };
  }

  async update(id: string, data: ClinicUpdateInput) {
    const [updatedClinic] = await this.database
      .update(clinic)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(clinic.id, id))
      .returning();

    return updatedClinic ?? null;
  }

  async delete(id: string) {
    const [deletedClinic] = await this.database
      .delete(clinic)
      .where(eq(clinic.id, id))
      .returning();

    return deletedClinic ?? null;
  }

  async searchByName(name: string, page = 1, limit = 20) {
    const query = this.database
      .select()
      .from(clinic)
      .where(ilike(clinic.name, `%${name}%`))
      .$dynamic();

    const clinics = await this.withPagination(query, page, limit);
    const total = await this.database
      .select({ count: count() })
      .from(clinic)
      .where(ilike(clinic.name, `%${name}%`));

    return {
      data: clinics,
      meta: {
        total: total[0]?.count ?? 0,
        page,
        limit,
        totalPages: Math.ceil((total[0]?.count ?? 0) / limit),
      },
    };
  }
}
