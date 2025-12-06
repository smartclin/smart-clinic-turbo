import { and, desc, eq } from 'drizzle-orm';

import { usersToClinic } from '../schema';
import { BaseDAL } from './base-dal';

export class UsersToClinicDAL extends BaseDAL {
  async create(userId: string, clinicId: string, role: string, permissions?: string[]) {
    const [newAssociation] = await this.database
      .insert(usersToClinic)
      .values({
        userId,
        clinicId,
        role,
        permissions,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newAssociation ?? null;
  }

  async findByUserAndClinic(userId: string, clinicId: string) {
    const [association] = await this.database
      .select()
      .from(usersToClinic)
      .where(and(eq(usersToClinic.userId, userId), eq(usersToClinic.clinicId, clinicId)))
      .limit(1);

    return association ?? null;
  }

  async findByUser(userId: string) {
    return await this.database
      .select()
      .from(usersToClinic)
      .where(eq(usersToClinic.userId, userId))
      .orderBy(desc(usersToClinic.createdAt));
  }

  async findByClinic(clinicId: string) {
    return await this.database
      .select()
      .from(usersToClinic)
      .where(eq(usersToClinic.clinicId, clinicId))
      .orderBy(desc(usersToClinic.createdAt));
  }

  async updateRole(
    userId: string,
    clinicId: string,
    role: string,
    permissions?: string[],
  ) {
    const [updatedAssociation] = await this.database
      .update(usersToClinic)
      .set({
        role,
        permissions,
        updatedAt: new Date(),
      })
      .where(and(eq(usersToClinic.userId, userId), eq(usersToClinic.clinicId, clinicId)))
      .returning();

    return updatedAssociation ?? null;
  }

  async remove(userId: string, clinicId: string) {
    const [deletedAssociation] = await this.database
      .delete(usersToClinic)
      .where(and(eq(usersToClinic.userId, userId), eq(usersToClinic.clinicId, clinicId)))
      .returning();

    return deletedAssociation ?? null;
  }

  async hasPermission(userId: string, clinicId: string, permission: string) {
    const association = await this.findByUserAndClinic(userId, clinicId);
    if (!association) {
      return false;
    }

    return association.permissions?.includes(permission) || association.role === 'admin';
  }
}
