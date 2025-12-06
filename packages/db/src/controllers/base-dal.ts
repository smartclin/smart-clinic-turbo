import type { PgSelect } from 'drizzle-orm/pg-core';

import db from '..';

export abstract class BaseDAL {
  protected readonly database;

  constructor(database = db) {
    this.database = database;
  }

  protected withPagination<T extends PgSelect>(query: T, page = 1, limit = 20): T {
    const offset = (page - 1) * limit;
    return query.limit(limit).offset(offset) as T;
  }
}

// ⬇️ FIX: Replaced all separate 'import type' and 'export type' with 'export type from' ⬇️
export type { AppointmentDAL } from './appointment-dal';
export type { BillingTransactionDAL } from './billingTransaction-dal';
export type { ClinicDAL } from './clinic-dal';
export type { DoctorDAL } from './doctor-dal';
export type { GrowthRecordDAL } from './growthRecord-dal';
export type { ImmunizationDAL } from './immunization-dal';
export type { MedicalRecordDAL } from './medicalRecord-dal';
export type { PatientDAL } from './patient-dal';
export type { PatientGuardianDAL } from './patientGuardian-dal';
export type { PrescriptionDAL } from './prescription-dal';
export type { UsersToClinicDAL } from './usersToClinic-dal';
export type { VitalsRecordDAL } from './vitalsRecord-dal';
