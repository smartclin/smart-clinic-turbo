import type {
  AppointmentCreateInput,
  AppointmentFilter,
  AppointmentUpdateInput,
} from '@smart-clinic/shared';
import { and, count, desc, eq, inArray, sql } from 'drizzle-orm';

import { appointment } from '../schema';
import { BaseDAL } from './base-dal';

export class AppointmentDAL extends BaseDAL {
  async create(data: AppointmentCreateInput) {
    const [newAppointment] = await this.database
      .insert(appointment)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newAppointment ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(appointment.id, id), eq(appointment.clinicId, clinicId))
      : eq(appointment.id, id);

    const [foundAppointment] = await this.database
      .select()
      .from(appointment)
      .where(whereClause)
      .limit(1);

    return foundAppointment ?? null;
  }

  async findByClinic(filter: AppointmentFilter = {}) {
    const {
      page = 1,
      limit = 20,
      clinicId,
      patientId,
      doctorId,
      status,
      from,
      to,
    } = filter;

    // Start with clinicId being mandatory for this query
    const conditions: (ReturnType<typeof sql> | undefined)[] = [
      clinicId ? eq(appointment.clinicId, clinicId) : undefined,
    ];

    if (patientId) {
      conditions.push(eq(appointment.patientId, patientId));
    }

    if (doctorId) {
      conditions.push(eq(appointment.doctorId, doctorId));
    }

    if (status?.length) {
      conditions.push(inArray(appointment.status, status));
    }

    // Date range
    conditions.push(
      from ? sql`${appointment.date} >= ${from}` : undefined,
      to ? sql`${appointment.date} <= ${to}` : undefined,
    );

    const whereClause = and(
      ...conditions.filter((c): c is ReturnType<typeof sql> => c !== undefined),
    );

    const query = this.database
      .select()
      .from(appointment)
      .where(whereClause)
      .orderBy(desc(appointment.date))
      .$dynamic();

    const appointments = await this.withPagination(query, page, limit);

    const total = await this.database
      .select({ count: count() })
      .from(appointment)
      .where(whereClause);

    const totalCount = total[0]?.count ?? 0;

    return {
      data: appointments,
      meta: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async findByDateRange(clinicId: string, startDate: Date, endDate: Date) {
    return await this.database
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.clinicId, clinicId),
          sql`${appointment.date} >= ${startDate}`,
          sql`${appointment.date} <= ${endDate}`,
        ),
      )
      .orderBy(appointment.date);
  }

  async findByDoctorAndDate(doctorId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await this.database
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.doctorId, doctorId),
          sql`${appointment.date} >= ${startOfDay}`,
          sql`${appointment.date} <= ${endOfDay}`,
          inArray(appointment.status, ['scheduled', 'confirmed']),
        ),
      )
      .orderBy(appointment.date);
  }

  async update(id: string, clinicId: string, data: AppointmentUpdateInput) {
    const [updatedAppointment] = await this.database
      .update(appointment)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(appointment.id, id), eq(appointment.clinicId, clinicId)))
      .returning();

    return updatedAppointment ?? null;
  }

  async updateStatus(
    id: string,
    clinicId: string,
    status: AppointmentUpdateInput['status'],
  ) {
    const [updatedAppointment] = await this.database
      .update(appointment)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(and(eq(appointment.id, id), eq(appointment.clinicId, clinicId)))
      .returning();

    return updatedAppointment ?? null;
  }

  async getDoctorSchedule(doctorId: string, startDate: Date, endDate: Date) {
    return await this.database
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.doctorId, doctorId),
          sql`${appointment.date} >= ${startDate}`,
          sql`${appointment.date} <= ${endDate}`,
          inArray(appointment.status, ['scheduled', 'confirmed', 'in_progress']),
        ),
      )
      .orderBy(appointment.date);
  }

  async getUpcomingAppointments(clinicId: string, days = 7) {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    return await this.database
      .select()
      .from(appointment)
      .where(
        and(
          eq(appointment.clinicId, clinicId),
          sql`${appointment.date} >= ${startDate}`,
          sql`${appointment.date} <= ${endDate}`,
          inArray(appointment.status, ['scheduled', 'confirmed']),
        ),
      )
      .orderBy(appointment.date);
  }
}
