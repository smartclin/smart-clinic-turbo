// src/seed/config.ts

import type {
  appointment,
  billingTransaction,
  clinic,
  doctor,
  expense,
  expenseCategory,
  expenseSubcategory,
  growthRecord,
  immunization,
  medicalRecord,
  patient,
  patientGuardian,
  prescription,
  user,
  usersToClinic,
  vitalsRecord,
} from '../schema';

// --- 1. Types for Seed Data ---
export type UserInsert = typeof user.$inferInsert;
export type ClinicInsert = typeof clinic.$inferInsert;
export type DoctorInsert = typeof doctor.$inferInsert;
export type PatientInsert = typeof patient.$inferInsert;
export type AppointmentInsert = typeof appointment.$inferInsert;
export type MedicalRecordInsert = typeof medicalRecord.$inferInsert;
export type PatientGuardianInsert = typeof patientGuardian.$inferInsert;
export type VitalsRecordInsert = typeof vitalsRecord.$inferInsert;
export type GrowthRecordInsert = typeof growthRecord.$inferInsert;
export type ImmunizationInsert = typeof immunization.$inferInsert;
export type PrescriptionInsert = typeof prescription.$inferInsert;
export type BillingTransactionInsert = typeof billingTransaction.$inferInsert;
export type ExpenseCategoryInsert = typeof expenseCategory.$inferInsert;
export type ExpenseSubcategoryInsert = typeof expenseSubcategory.$inferInsert;
export type ExpenseInsert = typeof expense.$inferInsert;
export type UsersToClinicInsert = typeof usersToClinic.$inferInsert;

// --- 2. Configuration ---
// src/seed/config.ts (add to CONFIG object)
export const CONFIG = {
  numberOfClinics: 2,
  doctorsPerClinic: 4,
  patientsPerClinic: 25,
  appointmentsPerPatient: 3,
  medicalRecordsPerPatient: 3,
  guardiansPerPatient: 2,
  vitalsPerMedicalRecord: 1,
  growthRecordsPerPatient: 5,
  immunizationsPerPatient: 10,
  prescriptionsPerPatient: 4,
  billingTransactionsPerAppointment: 1,
  expenseCategoriesPerUser: 5,
  subcategoriesPerCategory: 3,
  expensesPerSubcategory: 8,
  // 🔥 ADD THESE NEW CONFIGS:
  systemUsersCount: 5, // For admins, staff, etc.
} as const;

// --- 3. Helper Functions ---
export function getRandomEnumValue<T extends readonly string[]>(arr: T): T[number] {
  const randomIndex = Math.floor(Math.random() * arr.length);
  return arr[randomIndex] as T[number];
}

export function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getRandomDecimal(min: number, max: number, decimals = 1): number {
  return Number.parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

export function getDateWithinLastMonth(): Date {
  const date = new Date();
  date.setDate(date.getDate() - getRandomInt(0, 30));
  return date;
}

// Pediatric-specific helper functions (keep these together)
export function generatePediatricBloodPressure(ageYears: number): {
  systolic: number;
  diastolic: number;
} {
  if (ageYears < 1) {
    return { systolic: getRandomInt(70, 90), diastolic: getRandomInt(45, 65) };
  }
  if (ageYears < 3) {
    return { systolic: getRandomInt(80, 110), diastolic: getRandomInt(50, 70) };
  }
  if (ageYears < 6) {
    return { systolic: getRandomInt(85, 115), diastolic: getRandomInt(55, 75) };
  }
  if (ageYears < 12) {
    return { systolic: getRandomInt(90, 120), diastolic: getRandomInt(60, 80) };
  }
  return { systolic: getRandomInt(100, 130), diastolic: getRandomInt(65, 85) };
}

export function generatePediatricHeartRate(ageYears: number): number {
  if (ageYears < 1) {
    return getRandomInt(100, 160);
  }
  if (ageYears < 3) {
    return getRandomInt(90, 150);
  }
  if (ageYears < 6) {
    return getRandomInt(80, 140);
  }
  if (ageYears < 12) {
    return getRandomInt(70, 130);
  }
  return getRandomInt(60, 120);
}

export function generatePediatricHeight(ageYears: number): number {
  if (ageYears < 1) {
    return getRandomDecimal(50, 75);
  }
  if (ageYears < 3) {
    return getRandomDecimal(75, 100);
  }
  if (ageYears < 6) {
    return getRandomDecimal(100, 120);
  }
  if (ageYears < 12) {
    return getRandomDecimal(120, 150);
  }
  return getRandomDecimal(150, 180);
}

export function generatePediatricWeight(ageYears: number): number {
  if (ageYears < 1) {
    return getRandomDecimal(3, 10);
  }
  if (ageYears < 3) {
    return getRandomDecimal(10, 15);
  }
  if (ageYears < 6) {
    return getRandomDecimal(15, 25);
  }
  if (ageYears < 12) {
    return getRandomDecimal(25, 50);
  }
  return getRandomDecimal(40, 70);
}
