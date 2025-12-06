// types/pediatric-clinic.ts
import { z } from 'zod';

// ==================== ENUM TYPES ====================
export type Relationship =
  | 'mother'
  | 'father'
  | 'grandparent'
  | 'guardian'
  | 'sibling'
  | 'other';
export type GuardianContactPreference = 'phone' | 'email' | 'sms' | 'whatsapp';
export type BillingStatus =
  | 'pending'
  | 'paid'
  | 'partially_paid'
  | 'cancelled'
  | 'refunded';
export type ImmunizationStatus =
  | 'administered'
  | 'scheduled'
  | 'missed'
  | 'contraindicated'
  | 'not_due';
export type PrescriptionStatus = 'active' | 'completed' | 'cancelled' | 'expired';
export type VitalStatus = 'normal' | 'elevated' | 'critical';
export type PatientSex = 'male' | 'female';
export type AppointmentStatus =
  | 'scheduled'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show';

// ==================== CORE CLINIC TYPES ====================

// Clinic
export const clinicSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  address: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  timezone: z.string().default('UTC'),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Clinic = z.infer<typeof clinicSchema>;

export const clinicCreateSchema = z.object({
  name: z.string().min(1, 'Clinic name is required'),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  timezone: z.string().default('UTC'),
});

export type ClinicCreateInput = z.infer<typeof clinicCreateSchema>;

export const clinicUpdateSchema = clinicCreateSchema.partial();
export type ClinicUpdateInput = z.infer<typeof clinicUpdateSchema>;

// Users to Clinic
export const usersToClinicSchema = z.object({
  userId: z.string(),
  clinicId: z.uuid(),
  role: z.string(),
  permissions: z.array(z.string()).nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type UsersToClinic = z.infer<typeof usersToClinicSchema>;

export const usersToClinicCreateSchema = z.object({
  userId: z.string(),
  clinicId: z.uuid(),
  role: z.string().min(1, 'Role is required'),
  permissions: z.array(z.string()).optional(),
});

export type UsersToClinicCreateInput = z.infer<typeof usersToClinicCreateSchema>;

// Doctor
export const doctorSchema = z.object({
  id: z.uuid(),
  clinicId: z.uuid(),
  name: z.string(),
  userId: z.string().nullable(),
  isActive: z.boolean().default(true),
  email: z.email(),
  phone: z.string().nullable(),
  licenseNumber: z.string().nullable(),
  avatarImageUrl: z.string().nullable(),
  availableFromWeekDay: z.number().int().min(0).max(6),
  availableToWeekDay: z.number().int().min(0).max(6),
  availableFromTime: z.string(), // Assuming time format 'HH:MM:SS'
  availableToTime: z.string(), // Assuming time format 'HH:MM:SS'
  specialty: z.string(),
  appointmentPrice: z.number().int(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Doctor = z.infer<typeof doctorSchema>;

export const doctorCreateSchema = z.object({
  clinicId: z.uuid(),
  name: z.string().min(1, 'Doctor name is required'),
  email: z.email(),
  phone: z.string().optional(),
  licenseNumber: z.string().optional(),
  avatarImageUrl: z.string().optional(),
  availableFromWeekDay: z.number().int().min(0).max(6),
  availableToWeekDay: z.number().int().min(0).max(6),
  availableFromTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
  availableToTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
  specialty: z.string().min(1, 'Specialty is required'),
  appointmentPrice: z.number().int().min(0),
  userId: z.string().optional(),
});

export type DoctorCreateInput = z.infer<typeof doctorCreateSchema>;

export const doctorUpdateSchema = doctorCreateSchema.partial().omit({ clinicId: true });
export type DoctorUpdateInput = z.infer<typeof doctorUpdateSchema>;

// Patient
export const patientSchema = z.object({
  id: z.uuid(),
  userId: z.string(),
  clinicId: z.uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.email(),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  dateOfBirth: z.coerce.date().nullable(),
  image: z.string().nullable(),
  bloodType: z.string().nullable(),
  allergies: z.string().nullable(),
  chronicConditions: z.string().nullable(),
  emergencyContactName: z.string().nullable(),
  emergencyContactPhone: z.string().nullable(),
  notes: z.string().nullable(),
  isActive: z.union([z.boolean(), z.null()]).default(true),
  createdAt: z.coerce.date(),
  gender: z.enum(['male', 'female']),
  updatedAt: z.coerce.date().nullable(),
});

export type Patient = z.infer<typeof patientSchema>;

export const patientCreateSchema = z.object({
  clinicId: z.uuid(),
  userId: z.string(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.enum(['male', 'female']),
  bloodType: z.string().optional(),
  allergies: z.string().optional(),
  chronicConditions: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  notes: z.string().optional(),
});

export type PatientCreateInput = z.infer<typeof patientCreateSchema>;

export const patientUpdateSchema = patientCreateSchema.partial().omit({ clinicId: true });
export type PatientUpdateInput = z.infer<typeof patientUpdateSchema>;

// Appointment
export const appointmentSchema = z.object({
  id: z.uuid(),
  date: z.coerce.date(),
  appointmentPrice: z.number().int(),
  clinicId: z.uuid(),
  patientId: z.uuid(),
  doctorId: z.uuid(),
  durationMinutes: z.number().int().default(30),
  status: z.enum([
    'scheduled',
    'confirmed',
    'in_progress',
    'completed',
    'cancelled',
    'no_show',
  ]),
  type: z.string(),
  reason: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Appointment = z.infer<typeof appointmentSchema>;

export const appointmentCreateSchema = z.object({
  date: z.coerce.date(),
  appointmentPrice: z.number().int().min(0),
  clinicId: z.uuid(),
  patientId: z.uuid(),
  doctorId: z.uuid(),
  durationMinutes: z.number().int().default(30),
  type: z.string().min(1, 'Appointment type is required'),
  reason: z.string().optional(),
  notes: z.string().optional(),
  status: z
    .enum(['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'])
    .default('scheduled'),
});

export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;

export const appointmentUpdateSchema = appointmentCreateSchema
  .partial()
  .omit({ clinicId: true });
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;

// Medical Record
export const medicalRecordSchema = z.object({
  id: z.uuid(),
  patientId: z.uuid(),
  appointmentId: z.uuid().nullable(),
  doctorId: z.uuid(),
  clinicId: z.uuid(),
  diagnosis: z.string(),
  symptoms: z.string().nullable(),
  treatment: z.string().nullable(),
  medications: z.string().nullable(),
  encounterDate: z.coerce.date(),
  subjective: z.string().nullable(),
  objective: z.string().nullable(),
  assessment: z.string().nullable(),
  plan: z.string().nullable(),
  notes: z.string().nullable(),
  attachments: z.string().nullable(),
  followUpDate: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type MedicalRecord = z.infer<typeof medicalRecordSchema>;

export const medicalRecordCreateSchema = z.object({
  patientId: z.uuid(),
  appointmentId: z.uuid().optional(),
  doctorId: z.uuid(),
  clinicId: z.uuid(),
  diagnosis: z.string().min(1, 'Diagnosis is required'),
  symptoms: z.string().optional(),
  treatment: z.string().optional(),
  medications: z.string().optional(),
  encounterDate: z.coerce.date().default(() => new Date()),
  subjective: z.string().optional(),
  objective: z.string().optional(),
  assessment: z.string().optional(),
  plan: z.string().optional(),
  notes: z.string().optional(),
  attachments: z.string().optional(),
  followUpDate: z.coerce.date().optional(),
});

export type MedicalRecordCreateInput = z.infer<typeof medicalRecordCreateSchema>;

export const medicalRecordUpdateSchema = medicalRecordCreateSchema
  .partial()
  .omit({ clinicId: true });
export type MedicalRecordUpdateInput = z.infer<typeof medicalRecordUpdateSchema>;

// ==================== PEDIATRIC-SPECIFIC TYPES ====================

// Patient Guardian
export const patientGuardianSchema = z.object({
  id: z.uuid(),
  patientId: z.uuid(),
  firstName: z.string(),
  lastName: z.string(),
  relationship: z.enum([
    'mother',
    'father',
    'grandparent',
    'guardian',
    'sibling',
    'other',
  ]),
  phone: z.string(),
  email: z.string().nullable(),
  address: z.string().nullable(),
  isPrimary: z.boolean().default(false),
  contactPreference: z.enum(['phone', 'email', 'sms', 'whatsapp']).default('phone'),
  canPickUpChild: z.boolean().default(true),
  emergencyContact: z.boolean().default(false),
  notes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type PatientGuardian = z.infer<typeof patientGuardianSchema>;

export const patientGuardianCreateSchema = z.object({
  patientId: z.uuid(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  relationship: z.enum([
    'mother',
    'father',
    'grandparent',
    'guardian',
    'sibling',
    'other',
  ]),
  phone: z.string().min(1, 'Phone number is required'),
  email: z.email().optional(),
  address: z.string().optional(),
  isPrimary: z.boolean().default(false),
  contactPreference: z.enum(['phone', 'email', 'sms', 'whatsapp']).default('phone'),
  canPickUpChild: z.boolean().default(true),
  emergencyContact: z.boolean().default(false),
  notes: z.string().optional(),
});

export type PatientGuardianCreateInput = z.infer<typeof patientGuardianCreateSchema>;

export const patientGuardianUpdateSchema = patientGuardianCreateSchema
  .partial()
  .omit({ patientId: true });
export type PatientGuardianUpdateInput = z.infer<typeof patientGuardianUpdateSchema>;

// Vitals Record
export const vitalsRecordSchema = z.object({
  id: z.uuid(),
  clinicId: z.uuid(),
  patientId: z.uuid(),
  medicalRecordId: z.uuid().nullable(),
  appointmentId: z.uuid().nullable(),
  doctorId: z.uuid().nullable(),
  recordedAt: z.coerce.date(),
  heightCm: z.number().nullable(),
  weightKg: z.number().nullable(),
  headCircumferenceCm: z.number().nullable(),
  temperatureC: z.number().nullable(),
  heartRateBpm: z.number().int().nullable(),
  respiratoryRateBpm: z.number().int().nullable(),
  oxygenSaturation: z.number().int().nullable(),
  systolicBp: z.number().int().nullable(),
  diastolicBp: z.number().int().nullable(),
  heightPercentile: z.number().nullable(),
  weightPercentile: z.number().nullable(),
  headCircumferencePercentile: z.number().nullable(),
  bmiPercentile: z.number().nullable(),
  temperatureStatus: z.enum(['normal', 'elevated', 'critical']).nullable(),
  heartRateStatus: z.enum(['normal', 'elevated', 'critical']).nullable(),
  respiratoryStatus: z.enum(['normal', 'elevated', 'critical']).nullable(),
  notes: z.string().nullable(),
  recordedBy: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type VitalsRecord = z.infer<typeof vitalsRecordSchema>;

export const vitalsRecordCreateSchema = z.object({
  clinicId: z.uuid(),
  patientId: z.uuid(),
  medicalRecordId: z.uuid().optional(),
  appointmentId: z.uuid().optional(),
  doctorId: z.uuid().optional(),
  recordedAt: z.coerce.date().default(() => new Date()),
  heightCm: z.number().min(0).max(200).optional(),
  weightKg: z.number().min(0).max(200).optional(),
  headCircumferenceCm: z.number().min(0).max(100).optional(),
  temperatureC: z.number().min(30).max(45).optional(),
  heartRateBpm: z.number().int().min(0).max(300).optional(),
  respiratoryRateBpm: z.number().int().min(0).max(100).optional(),
  oxygenSaturation: z.number().int().min(0).max(100).optional(),
  systolicBp: z.number().int().min(0).max(300).optional(),
  diastolicBp: z.number().int().min(0).max(200).optional(),
  notes: z.string().optional(),
  recordedBy: z.string().optional(),
});

export type VitalsRecordCreateInput = z.infer<typeof vitalsRecordCreateSchema>;

// Growth Record
const cleanOptional = <T extends z.ZodTypeAny>(schema: T) =>
  schema.nullish().transform((v) => v ?? undefined);

export const growthRecordSchema = z.object({
  id: z.uuid().optional(),
  clinicId: z.uuid(),
  patientId: z.uuid(),
  dateRecorded: z.date(),
  patientAgeMonths: z.number(),

  heightCm: cleanOptional(z.number()),
  weightKg: cleanOptional(z.number()),
  headCircumferenceCm: cleanOptional(z.number()),

  heightPercentile: cleanOptional(z.number()),
  weightPercentile: cleanOptional(z.number()),
  headCircumferencePercentile: cleanOptional(z.number()),

  growthStatus: cleanOptional(z.string()),
  notes: cleanOptional(z.string()),
  recordedBy: cleanOptional(z.string()),

  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export type GrowthRecord = z.infer<typeof growthRecordSchema>;

export const growthRecordCreateSchema = z.object({
  clinicId: z.uuid(),
  patientId: z.uuid(),
  dateRecorded: z.coerce.date().default(() => new Date()),
  patientAgeMonths: z.number().min(0).max(240),
  heightCm: z.number().min(0).max(200).optional(),
  weightKg: z.number().min(0).max(200).optional(),
  headCircumferenceCm: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
  recordedBy: z.string().optional(),
});

export type GrowthRecordCreateInput = z.infer<typeof growthRecordCreateSchema>;
export const growthRecordUpdateSchema = growthRecordCreateSchema
  .partial()
  .omit({ patientId: true });

export type GrowthRecordUpdateInput = z.infer<typeof growthRecordUpdateSchema>;
// Immunization
export const immunizationSchema = z.object({
  id: z.uuid(),
  clinicId: z.uuid(),
  patientId: z.uuid(),
  vaccineName: z.string(),
  vaccineCode: z.string().nullable(),
  manufacturer: z.string().nullable(),
  lotNumber: z.string().nullable(),
  dateAdministered: z.coerce.date(),
  administeringDoctorId: z.uuid().nullable(),
  status: z
    .enum(['administered', 'scheduled', 'missed', 'contraindicated', 'not_due'])
    .default('administered'),
  nextDueDate: z.coerce.date().nullable(),
  doseNumber: z.number().int().nullable(),
  totalDoses: z.number().int().nullable(),
  route: z.string().nullable(),
  site: z.string().nullable(),
  adverseReactions: z.string().nullable(),
  notes: z.string().nullable(),
  attachmentUrl: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Immunization = z.infer<typeof immunizationSchema>;

export const immunizationCreateSchema = z.object({
  clinicId: z.uuid(),
  patientId: z.uuid(),
  vaccineName: z.string().min(1, 'Vaccine name is required'),
  vaccineCode: z.string().optional(),
  manufacturer: z.string().optional(),
  lotNumber: z.string().optional(),
  dateAdministered: z.coerce.date().default(() => new Date()),
  administeringDoctorId: z.uuid().optional(),
  status: z
    .enum(['administered', 'scheduled', 'missed', 'contraindicated', 'not_due'])
    .default('administered'),
  nextDueDate: z.coerce.date().optional(),
  doseNumber: z.number().int().optional(),
  totalDoses: z.number().int().optional(),
  route: z.string().optional(),
  site: z.string().optional(),
  adverseReactions: z.string().optional(),
  notes: z.string().optional(),
  attachmentUrl: z.string().optional(),
});

export type ImmunizationCreateInput = z.infer<typeof immunizationCreateSchema>;

export const immunizationUpdateSchema = immunizationCreateSchema
  .partial()
  .omit({ clinicId: true, patientId: true });
export type ImmunizationUpdateInput = z.infer<typeof immunizationUpdateSchema>;

// Prescription
export const prescriptionSchema = z.object({
  id: z.uuid(),
  clinicId: z.uuid(),
  patientId: z.uuid(),
  doctorId: z.uuid(),
  medicalRecordId: z.uuid().nullable(),
  medicationName: z.string(),
  genericName: z.string().nullable(),
  medicationCode: z.string().nullable(),
  dosage: z.string(),
  frequency: z.string(),
  route: z.string().nullable(),
  durationDays: z.number().int().nullable(),
  quantity: z.string().nullable(),
  refills: z.number().int().default(0),
  instructions: z.string().nullable(),
  specialInstructions: z.string().nullable(),
  datePrescribed: z.coerce.date(),
  startDate: z.coerce.date().nullable(),
  endDate: z.coerce.date().nullable(),
  status: z.enum(['active', 'completed', 'cancelled', 'expired']).default('active'),
  isControlledSubstance: z.boolean().default(false),
  warnings: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Prescription = z.infer<typeof prescriptionSchema>;

export const prescriptionCreateSchema = z.object({
  clinicId: z.uuid(),
  patientId: z.uuid(),
  doctorId: z.uuid(),
  medicalRecordId: z.uuid().optional(),
  medicationName: z.string().min(1, 'Medication name is required'),
  genericName: z.string().optional(),
  medicationCode: z.string().optional(),
  dosage: z.string().min(1, 'Dosage is required'),
  frequency: z.string().min(1, 'Frequency is required'),
  route: z.string().optional(),
  durationDays: z.number().int().min(1).optional(),
  quantity: z.string().optional(),
  refills: z.number().int().min(0).default(0),
  instructions: z.string().optional(),
  specialInstructions: z.string().optional(),
  datePrescribed: z.coerce.date().default(() => new Date()),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  status: z.enum(['active', 'completed', 'cancelled', 'expired']).optional(),
  warnings: z.string().optional(),
  notes: z.string().optional(),
  isControlledSubstance: z.boolean().default(false),
});

export type PrescriptionCreateInput = z.infer<typeof prescriptionCreateSchema>;

export const prescriptionUpdateSchema = prescriptionCreateSchema
  .partial()

  .omit({ clinicId: true, patientId: true, doctorId: true });
export type PrescriptionUpdateInput = z.infer<typeof prescriptionUpdateSchema>;

// Billing Transaction
export const billingTransactionSchema = z.object({
  id: z.uuid(),
  clinicId: z.uuid(),
  patientId: z.uuid(),
  appointmentId: z.uuid().nullable(),
  invoiceNumber: z.string(),
  amountCents: z.number().int(),
  taxCents: z.number().int().default(0),
  discountCents: z.number().int().default(0),
  totalCents: z.number().int(),
  paidCents: z.number().int().default(0),
  balanceCents: z.number().int(),
  status: z
    .enum(['pending', 'paid', 'partially_paid', 'cancelled', 'refunded'])
    .default('pending'),
  date: z.coerce.date(),
  dueDate: z.coerce.date().nullable(),
  paidAt: z.coerce.date().nullable(),
  paymentMethod: z.string().nullable(),
  paymentReference: z.string().nullable(),
  description: z.string().nullable(),
  serviceCodes: z.array(z.string()).nullable(),
  diagnosisCodes: z.array(z.string()).nullable(),
  insuranceProviderId: z.string().nullable(),
  insuranceClaimId: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type BillingTransaction = z.infer<typeof billingTransactionSchema>;

export const billingTransactionCreateSchema = z.object({
  clinicId: z.uuid(),
  patientId: z.uuid(),
  appointmentId: z.uuid().optional(),
  invoiceNumber: z.string().min(1, 'Invoice number is required'),
  amountCents: z.number().int().min(0),
  taxCents: z.number().int().min(0).default(0),
  paidCents: z.number().int().min(0).default(0),
  discountCents: z.number().int().min(0).default(0),
  description: z.string().optional(),
  serviceCodes: z.array(z.string()).optional(),
  diagnosisCodes: z.array(z.string()).optional(),
  status: z
    .enum(['pending', 'paid', 'partially_paid', 'cancelled', 'refunded'])
    .default('pending'),
  paymentMethod: z.string().optional(),
  paymentReference: z.string().optional(),
  paidAt: z.coerce.date().optional(),
  insuranceProviderId: z.string().optional(),
  insuranceClaimId: z.string().optional(),
  notes: z.string().optional(),
  date: z.coerce.date().default(() => new Date()),
  dueDate: z.coerce.date().optional(),
});

export type BillingTransactionCreateInput = z.infer<
  typeof billingTransactionCreateSchema
>;

export const billingTransactionUpdateSchema = billingTransactionCreateSchema
  .partial()
  .omit({ clinicId: true, patientId: true });
export type BillingTransactionUpdateInput = z.infer<
  typeof billingTransactionUpdateSchema
>;

// ==================== EXPENSE TYPES ====================

// Expense Category
export const expenseCategorySchema = z.object({
  id: z.uuid(),
  userId: z.string(),
  name: z.string(),
  color: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type ExpenseCategory = z.infer<typeof expenseCategorySchema>;

export const expenseCategoryCreateSchema = z.object({
  userId: z.string(),
  name: z.string().min(1, 'Category name is required'),
  color: z.string().min(1, 'Color is required'),
});

export type ExpenseCategoryCreateInput = z.infer<typeof expenseCategoryCreateSchema>;

// Expense Subcategory
export const expenseSubcategorySchema = z.object({
  id: z.uuid(),
  expenseCategoryId: z.uuid(),
  name: z.string(),
  color: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type ExpenseSubcategory = z.infer<typeof expenseSubcategorySchema>;

export const expenseSubcategoryCreateSchema = z.object({
  expenseCategoryId: z.uuid(),
  name: z.string().min(1, 'Subcategory name is required'),
  color: z.string().min(1, 'Color is required'),
});

export type ExpenseSubcategoryCreateInput = z.infer<
  typeof expenseSubcategoryCreateSchema
>;

// Expense
export const expenseSchema = z.object({
  id: z.uuid(),
  userId: z.string(),
  expenseSubcategoryId: z.uuid(),
  amount: z.number(),
  date: z.coerce.date(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Expense = z.infer<typeof expenseSchema>;

export const expenseCreateSchema = z.object({
  userId: z.string(),
  expenseSubcategoryId: z.uuid(),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  date: z.coerce.date().default(() => new Date()),
});

export type ExpenseCreateInput = z.infer<typeof expenseCreateSchema>;

// ==================== RELATION TYPES ====================

// Clinic with relations
export type ClinicWithRelations = Clinic & {
  doctors?: Doctor[];
  patients?: Patient[];
  appointments?: Appointment[];
  medicalRecords?: MedicalRecord[];
  vitalsRecords?: VitalsRecord[];
  growthRecords?: GrowthRecord[];
  immunizations?: Immunization[];
  prescriptions?: Prescription[];
  billingTransactions?: BillingTransaction[];
  usersToClinics?: UsersToClinic[];
};

// Patient with relations
export type PatientWithRelations = Patient & {
  clinic?: Clinic;
  appointments?: Appointment[];
  medicalRecords?: MedicalRecord[];
  guardians?: PatientGuardian[];
  vitalsRecords?: VitalsRecord[];
  growthRecords?: GrowthRecord[];
  immunizations?: Immunization[];
  prescriptions?: Prescription[];
  billingTransactions?: BillingTransaction[];
};

// Doctor with relations
export type DoctorWithRelations = Doctor & {
  clinic?: Clinic;
  appointments?: Appointment[];
  medicalRecords?: MedicalRecord[];
  vitalsRecords?: VitalsRecord[];
  prescriptions?: Prescription[];
  immunizations?: Immunization[];
};

// Appointment with relations
export type AppointmentWithRelations = Appointment & {
  clinic?: Clinic;
  patient?: Patient;
  doctor?: Doctor;
  medicalRecords?: MedicalRecord[];
  vitalsRecords?: VitalsRecord[];
  billingTransactions?: BillingTransaction[];
};

// Medical Record with relations
export type MedicalRecordWithRelations = MedicalRecord & {
  patient?: Patient;
  appointment?: Appointment;
  doctor?: Doctor;
  clinic?: Clinic;
  vitalsRecords?: VitalsRecord[];
};

// ==================== FILTER TYPES ====================

// Common filter types for pagination and search
export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface DateRangeFilter {
  from?: Date;
  to?: Date;
}

export interface PatientFilter extends PaginationParams {
  clinicId?: string;
  search?: string;
  isActive?: boolean;
}

export interface AppointmentFilter extends PaginationParams, DateRangeFilter {
  clinicId?: string;
  patientId?: string;
  doctorId?: string;
  status?: AppointmentStatus[];
}

export interface BillingFilter extends PaginationParams, DateRangeFilter {
  clinicId?: string;
  patientId?: string;
  status?: BillingStatus[];
}

// ==================== RESPONSE TYPES ====================

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
