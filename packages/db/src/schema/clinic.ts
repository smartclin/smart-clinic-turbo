import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  time,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

import { user } from './auth';

export const relationshipEnum = pgEnum('relationship', [
  'mother',
  'father',
  'grandparent',
  'guardian',
  'sibling',
  'other',
]);

export const guardianContactPreferenceEnum = pgEnum('contact_preference', [
  'phone',
  'email',
  'sms',
  'whatsapp',
]);

export const billingStatusEnum = pgEnum('billing_status', [
  'pending',
  'paid',
  'partially_paid',
  'cancelled',
  'refunded',
]);

export const immunizationStatusEnum = pgEnum('immunization_status', [
  'administered',
  'scheduled',
  'missed',
  'contraindicated',
  'not_due',
]);

export const prescriptionStatusEnum = pgEnum('prescription_status', [
  'active',
  'completed',
  'cancelled',
  'expired',
]);

export const vitalStatusEnum = pgEnum('vital_status', ['normal', 'elevated', 'critical']);

export const clinic = pgTable(
  'clinics',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    address: text('address'),
    phone: text('phone'),
    email: text('email'),
    timezone: text('timezone').default('UTC'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => [
    // Index for fast search by name
    index('clinics_name_idx').on(table.name),
    // Index for email lookups
    index('clinics_email_idx').on(table.email),
  ],
);

export const usersToClinic = pgTable(
  'users_to_clinics',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    role: text('role').notNull(),
    permissions: text('permissions').array(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    // Composite primary key for unique user-clinic associations
    primaryKey({ columns: [table.userId, table.clinicId] }),
    // Index on clinicId for fast lookups
    index('users_to_clinics_clinic_id_idx').on(table.clinicId),
    // Index on userId for user-based queries
    index('users_to_clinics_user_id_idx').on(table.userId),
  ],
);

export const usersToClinicRelations = relations(usersToClinic, ({ one }) => ({
  user: one(user, {
    fields: [usersToClinic.userId],
    references: [user.id],
  }),
  clinic: one(clinic, {
    fields: [usersToClinic.clinicId],
    references: [clinic.id],
  }),
}));

export type UsersToClinic = typeof usersToClinic.$inferSelect;

export const clinicRelations = relations(clinic, ({ many }) => ({
  doctors: many(doctor),
  patients: many(patient),
  appointments: many(appointment),
  medicalRecords: many(medicalRecord),
  vitalsRecords: many(vitalsRecord),
  growthRecords: many(growthRecord),
  immunizations: many(immunization),
  prescriptions: many(prescription),
  billingTransactions: many(billingTransaction),
  usersToClinics: many(usersToClinic),
}));

export type Clinic = typeof clinic.$inferSelect;

export const doctor = pgTable(
  'doctors',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    isActive: boolean('is_active').default(true),
    email: text('email').notNull(),
    phone: text('phone'),
    licenseNumber: text('license_number'),
    avatarImageUrl: text('avatar_image_url'),
    // 1 - Monday, 2 - Tuesday, 3 - Wednesday, 4 - Thursday, 5 - Friday, 6 - Saturday, 0 - Sunday
    availableFromWeekDay: integer('available_from_week_day').notNull(),
    availableToWeekDay: integer('available_to_week_day').notNull(),
    availableFromTime: time('available_from_time').notNull(),
    availableToTime: time('available_to_time').notNull(),
    specialty: text('specialty').notNull(),
    appointmentPrice: integer('appointment_price_in_cents').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => [
    // Index on FK for fast clinic-based queries
    index('doctors_clinic_id_idx').on(table.clinicId),
    // Index for searching doctors by name within clinic
    index('doctors_clinic_id_name_idx').on(table.clinicId, table.name),
    // Unique email per clinic
    unique('doctors_clinic_id_email_unique').on(table.clinicId, table.email),
  ],
);

export const doctorRelations = relations(doctor, ({ many, one }) => ({
  clinic: one(clinic, {
    fields: [doctor.clinicId],
    references: [clinic.id],
  }),
  user: one(user, {
    fields: [doctor.userId],
    references: [user.id],
  }),
  appointments: many(appointment),
  medicalRecords: many(medicalRecord),
  vitalsRecords: many(vitalsRecord),
  prescriptions: many(prescription),
  immunizations: many(immunization),
}));

export type Doctor = typeof doctor.$inferSelect;

export const patientSexEnum = pgEnum('patient_sex', ['male', 'female']);

export const patient = pgTable(
  'patients',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    email: text('email'),
    phone: text('phone'),
    address: text('address'),
    dateOfBirth: timestamp('date_of_birth'),
    image: text('image'),
    bloodType: text('blood_type'),
    allergies: text('allergies'),
    chronicConditions: text('chronic_conditions'),
    emergencyContactName: text('emergency_contact_name'),
    emergencyContactPhone: text('emergency_contact_phone'),
    notes: text('notes'),
    isActive: boolean('is_active').default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    gender: patientSexEnum('gender').notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Index on FK for clinic-based queries
    index('patients_clinic_id_idx').on(table.clinicId),
    // Composite index for search/filter operations
    index('patients_clinic_id_search_idx').on(
      table.clinicId,
      table.lastName,
      table.firstName,
      table.id,
    ),
    // Unique medical record number per clinic
    unique('patients_clinic_id_mrn_unique').on(table.clinicId, table.id),
    // Unique email per clinic (if provided)
    unique('patients_clinic_id_email_unique').on(table.clinicId, table.email),
    // Index for date-based queries
    index('patients_date_of_birth_idx').on(table.dateOfBirth),
  ],
);

export const patientRelations = relations(patient, ({ one, many }) => ({
  clinic: one(clinic, {
    fields: [patient.clinicId],
    references: [clinic.id],
  }),
  user: one(user, {
    fields: [patient.userId],
    references: [user.id],
  }),
  appointments: many(appointment),
  medicalRecords: many(medicalRecord),
  guardians: many(patientGuardian),
  vitalsRecords: many(vitalsRecord),
  growthRecords: many(growthRecord),
  immunizations: many(immunization),
  prescriptions: many(prescription),
  billingTransactions: many(billingTransaction),
}));

export const appointmentStatusEnum = pgEnum('appointment_status', [
  'scheduled',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'no_show',
]);

export const appointment = pgTable(
  'appointments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    date: timestamp('date').notNull(),
    appointmentPrice: integer('appointment_price_in_cents').notNull(),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patient.id, { onDelete: 'cascade' }),
    doctorId: uuid('doctor_id')
      .notNull()
      .references(() => doctor.id, { onDelete: 'cascade' }),
    durationMinutes: integer('duration_minutes').default(30),
    status: appointmentStatusEnum('status').default('scheduled'),
    type: text('type').notNull(), // 'consultation', 'follow_up', 'vaccination', etc.
    reason: text('reason'),
    notes: text('notes'),

    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => [
    // Index on FK for clinic-based queries
    index('appointments_clinic_id_idx').on(table.clinicId),
    // Composite index for date-based queries within clinic
    index('appointments_clinic_id_date_idx').on(table.clinicId, table.date),
    // Index for patient's appointment history
    index('appointments_patient_id_date_idx').on(table.patientId, table.date),
    // Index for doctor's schedule
    index('appointments_doctor_id_date_idx').on(table.doctorId, table.date),
    // Index for status-based queries
    index('appointments_status_idx').on(table.status),
  ],
);

export const appointmentRelations = relations(appointment, ({ one, many }) => ({
  clinic: one(clinic, {
    fields: [appointment.clinicId],
    references: [clinic.id],
  }),
  patient: one(patient, {
    fields: [appointment.patientId],
    references: [patient.id],
  }),
  doctor: one(doctor, {
    fields: [appointment.doctorId],
    references: [doctor.id],
  }),
  medicalRecords: many(medicalRecord),
  vitalsRecords: many(vitalsRecord),
  billingTransactions: many(billingTransaction),
}));

export type Appointment = typeof appointment.$inferSelect;

export const medicalRecord = pgTable(
  'medical_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patient.id, { onDelete: 'cascade' }),
    appointmentId: uuid('appointment_id').references(() => appointment.id, {
      onDelete: 'set null',
    }),
    doctorId: uuid('doctor_id')
      .notNull()
      .references(() => doctor.id, { onDelete: 'cascade' }),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    diagnosis: text('diagnosis').notNull(),
    symptoms: text('symptoms'),
    treatment: text('treatment'),
    medications: text('medications'),
    encounterDate: timestamp('encounter_date', {
      withTimezone: true,
      mode: 'date',
    }).notNull(),
    subjective: text('subjective'), // Patient's complaints
    objective: text('objective'), // Doctor's observations
    assessment: text('assessment'), // Diagnosis
    plan: text('plan'), // Treatment plan
    notes: text('notes'),
    attachments: text('attachments'), // JSON array of file URLs
    followUpDate: timestamp('follow_up_date'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    // Index on FK for clinic-based queries
    index('medical_records_clinic_id_idx').on(table.clinicId),
    // Composite index for patient's medical history
    index('medical_records_patient_id_date_idx').on(table.patientId, table.encounterDate),
    // Index for appointment-based lookups
    index('medical_records_appointment_id_idx').on(table.appointmentId),
    // Index for doctor's records
    index('medical_records_doctor_id_idx').on(table.doctorId),
  ],
);

export const medicalRecordRelations = relations(medicalRecord, ({ one, many }) => ({
  patient: one(patient, {
    fields: [medicalRecord.patientId],
    references: [patient.id],
  }),
  appointment: one(appointment, {
    fields: [medicalRecord.appointmentId],
    references: [appointment.id],
  }),
  doctor: one(doctor, {
    fields: [medicalRecord.doctorId],
    references: [doctor.id],
  }),
  clinic: one(clinic, {
    fields: [medicalRecord.clinicId],
    references: [clinic.id],
  }),
  vitalsRecords: many(vitalsRecord),
}));

export type MedicalRecords = typeof medicalRecord.$inferSelect;

export const expenseCategory = pgTable('expense_category', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  color: text('color').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => new Date())
    .notNull(),
});

export const expenseSubcategory = pgTable('expense_subcategory', {
  id: uuid('id').defaultRandom().primaryKey(),
  expenseCategoryId: uuid('expense_category_id')
    .notNull()
    .references(() => expenseCategory.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  color: text('color').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => new Date())
    .notNull(),
});

export type ExpenseSubcategory = typeof expenseSubcategory.$inferSelect;

export type ExpenseCategory = typeof expenseCategory.$inferSelect;

export const expense = pgTable('expense', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  expenseSubcategoryId: uuid('expense_subcategory_id')
    .notNull()
    .references(() => expenseSubcategory.id, { onDelete: 'cascade' }),
  amount: real('amount').notNull(),
  date: timestamp('date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .$onUpdate(() => new Date())
    .notNull(),
});

export type Expense = typeof expense.$inferSelect;

// Patient Guardians
export const patientGuardian = pgTable(
  'patient_guardians',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patient.id, { onDelete: 'cascade' }),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    relationship: relationshipEnum('relationship').notNull(),
    phone: text('phone_number').notNull(),
    email: text('email'),
    address: text('address'),
    isPrimary: boolean('is_primary').default(false),
    contactPreference:
      guardianContactPreferenceEnum('contact_preference').default('phone'),
    canPickUpChild: boolean('can_pick_up_child').default(true),
    emergencyContact: boolean('emergency_contact').default(false),
    notes: text('notes'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Index on patientId for fast lookups
    index('patient_guardians_patient_id_idx').on(table.patientId),
    // Index for primary guardian queries
    index('patient_guardians_patient_id_primary_idx').on(
      table.patientId,
      table.isPrimary,
    ),
    // Index for relationship-based queries
    index('patient_guardians_relationship_idx').on(table.relationship),
  ],
);

export const patientGuardianRelations = relations(patientGuardian, ({ one }) => ({
  patient: one(patient, {
    fields: [patientGuardian.patientId],
    references: [patient.id],
  }),
}));

// Vitals Records (Pediatric-specific measurements)
export const vitalsRecord = pgTable(
  'vitals_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patient.id, { onDelete: 'cascade' }),
    medicalRecordId: uuid('medical_record_id').references(() => medicalRecord.id, {
      onDelete: 'cascade',
    }),
    appointmentId: uuid('appointment_id').references(() => appointment.id, {
      onDelete: 'set null',
    }),
    doctorId: uuid('doctor_id').references(() => doctor.id, {
      onDelete: 'set null',
    }),
    recordedAt: timestamp('recorded_at', {
      withTimezone: true,
      mode: 'date',
    }).notNull(),

    // Pediatric-specific measurements
    heightCm: real('height_cm'), // Length/Height in cm
    weightKg: real('weight_kg'), // Weight in kg
    headCircumferenceCm: real('head_circumference_cm'), // Head circumference
    temperatureC: real('temperature_c'), // Temperature in Celsius
    heartRateBpm: integer('heart_rate_bpm'), // Heart rate
    respiratoryRateBpm: integer('respiratory_rate_bpm'), // Respiratory rate
    oxygenSaturation: integer('oxygen_saturation'), // SpO2 percentage

    // Blood pressure (pediatric norms differ by age)
    systolicBp: integer('systolic_bp'),
    diastolicBp: integer('diastolic_bp'),

    // Percentiles for growth tracking
    heightPercentile: real('height_percentile'),
    weightPercentile: real('weight_percentile'),
    headCircumferencePercentile: real('head_circumference_percentile'),
    bmiPercentile: real('bmi_percentile'),

    // Status indicators
    temperatureStatus: vitalStatusEnum('temperature_status'),
    heartRateStatus: vitalStatusEnum('heart_rate_status'),
    respiratoryStatus: vitalStatusEnum('respiratory_status'),

    notes: text('notes'),
    recordedBy: text('recorded_by'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Index on patientId with recordedAt DESC for quick history lookup
    index('vitals_records_patient_id_recorded_at_idx').on(
      table.patientId,
      table.recordedAt.desc(),
    ),
    // Index on clinicId for clinic-wide queries
    index('vitals_records_clinic_id_idx').on(table.clinicId),
    // Index on appointmentId for encounter-based lookups
    index('vitals_records_appointment_id_idx').on(table.appointmentId),
    // Index on medicalRecordId for SOAP note integration
    index('vitals_records_medical_record_id_idx').on(table.medicalRecordId),
  ],
);

export const vitalsRecordRelations = relations(vitalsRecord, ({ one }) => ({
  clinic: one(clinic, {
    fields: [vitalsRecord.clinicId],
    references: [clinic.id],
  }),
  patient: one(patient, {
    fields: [vitalsRecord.patientId],
    references: [patient.id],
  }),
  medicalRecord: one(medicalRecord, {
    fields: [vitalsRecord.medicalRecordId],
    references: [medicalRecord.id],
  }),
  appointment: one(appointment, {
    fields: [vitalsRecord.appointmentId],
    references: [appointment.id],
  }),
  doctor: one(doctor, {
    fields: [vitalsRecord.doctorId],
    references: [doctor.id],
  }),
}));

export type VitalsRecord = typeof vitalsRecord.$inferSelect;

// Growth Records (Long-term growth tracking)
export const growthRecord = pgTable(
  'growth_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patient.id, { onDelete: 'cascade' }),
    dateRecorded: timestamp('date_recorded', {
      withTimezone: true,
      mode: 'date',
    }).notNull(),
    patientAgeMonths: real('patient_age_months'),
    ageInDays: real('age_in_days'),
    // Measurements
    heightCm: real('height_cm'),
    weightKg: real('weight_kg'),
    headCircumferenceCm: real('head_circumference_cm'),

    // WHO Growth Chart Percentiles (standard for pediatrics)
    heightPercentile: real('height_percentile'),
    weightPercentile: real('weight_percentile'),
    headCircumferencePercentile: real('head_circumference_percentile'),
    bmiPercentile: real('bmi_percentile'),

    // Z-scores for more precise tracking
    heightZScore: real('height_z_score'),
    weightZScore: real('weight_z_score'),
    bmiZScore: real('bmi_z_score'),

    // Growth velocity
    heightVelocityCmPerYear: real('height_velocity_cm_per_year'),
    weightVelocityKgPerYear: real('weight_velocity_kg_per_year'),

    // Growth status
    growthStatus: text('growth_status'), // 'normal', 'underweight', 'overweight', 'stunted', etc.
    notes: text('notes'),
    recordedBy: text('recorded_by'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Composite index for patient's growth history
    index('growth_records_patient_id_date_recorded_idx').on(
      table.patientId,
      table.dateRecorded.desc(),
    ),
    // Index on clinicId for clinic-wide queries
    index('growth_records_clinic_id_idx').on(table.clinicId),
    // Index for age-based queries (useful for growth chart generation)
    index('growth_records_patient_age_months_idx').on(table.patientAgeMonths),
    // Composite index for percentile-based filtering
    index('growth_records_percentile_idx').on(
      table.heightPercentile,
      table.weightPercentile,
    ),
  ],
);

export const growthRecordRelations = relations(growthRecord, ({ one }) => ({
  clinic: one(clinic, {
    fields: [growthRecord.clinicId],
    references: [clinic.id],
  }),
  patient: one(patient, {
    fields: [growthRecord.patientId],
    references: [patient.id],
  }),
}));

export type GrowthRecord = typeof growthRecord.$inferSelect;
export type NewGrowthRecord = typeof growthRecord.$inferInsert;
export type NewPatient = typeof patient.$inferInsert;
// Immunizations (Vaccination tracking)
export const immunization = pgTable(
  'immunizations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patient.id, { onDelete: 'cascade' }),
    vaccineName: text('vaccine_name').notNull(),
    vaccineCode: text('vaccine_code'), // CVX code
    manufacturer: text('manufacturer'),
    lotNumber: text('lot_number'),
    dateAdministered: timestamp('date_administered', {
      withTimezone: true,
      mode: 'date',
    }).notNull(),
    administeringDoctorId: uuid('administering_doctor_id').references(() => doctor.id, {
      onDelete: 'set null',
    }),
    status: immunizationStatusEnum('status').default('administered'),
    nextDueDate: timestamp('next_due_date', {
      withTimezone: true,
      mode: 'date',
    }),
    doseNumber: integer('dose_number'),
    totalDoses: integer('total_doses'),
    route: text('route'), // 'IM', 'SC', 'Oral', etc.
    site: text('site'), // 'Left Arm', 'Right Thigh', etc.
    adverseReactions: text('adverse_reactions'),
    notes: text('notes'),
    attachmentUrl: text('attachment_url'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Index on patientId for immunization history
    index('immunizations_patient_id_idx').on(table.patientId),
    // Composite index for vaccine lookup
    index('immunizations_patient_id_vaccine_name_idx').on(
      table.patientId,
      table.vaccineName,
    ),
    // Index on clinicId for clinic-wide queries
    index('immunizations_clinic_id_idx').on(table.clinicId),
    // Index for upcoming due dates
    index('immunizations_next_due_date_idx').on(table.nextDueDate),
    // Index for status-based queries
    index('immunizations_status_idx').on(table.status),
  ],
);

export const immunizationRelations = relations(immunization, ({ one }) => ({
  clinic: one(clinic, {
    fields: [immunization.clinicId],
    references: [clinic.id],
  }),
  patient: one(patient, {
    fields: [immunization.patientId],
    references: [patient.id],
  }),
  administeringDoctor: one(doctor, {
    fields: [immunization.administeringDoctorId],
    references: [doctor.id],
  }),
}));

export type Immunization = typeof immunization.$inferSelect;

// Prescriptions
export const prescription = pgTable(
  'prescriptions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patient.id, { onDelete: 'cascade' }),
    doctorId: uuid('doctor_id')
      .notNull()
      .references(() => doctor.id, { onDelete: 'cascade' }),
    medicalRecordId: uuid('medical_record_id').references(() => medicalRecord.id, {
      onDelete: 'cascade',
    }),
    medicationName: text('medication_name').notNull(),
    genericName: text('generic_name'),
    medicationCode: text('medication_code'), // NDC code
    dosage: text('dosage').notNull(), // e.g., "5mg"
    frequency: text('frequency').notNull(), // e.g., "twice daily"
    route: text('route'), // 'Oral', 'Topical', 'Inhalation', etc.
    durationDays: integer('duration_days'),
    quantity: text('quantity'), // e.g., "30 tablets"
    refills: integer('refills').default(0),
    instructions: text('instructions'),
    specialInstructions: text('special_instructions'), // Pediatric-specific: "Take with food", etc.
    datePrescribed: timestamp('date_prescribed', {
      withTimezone: true,
      mode: 'date',
    }).notNull(),
    startDate: timestamp('start_date', { withTimezone: true, mode: 'date' }),
    endDate: timestamp('end_date', { withTimezone: true, mode: 'date' }),
    status: prescriptionStatusEnum('status').default('active'),
    isControlledSubstance: boolean('is_controlled_substance').default(false),
    warnings: text('warnings'),
    notes: text('notes'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Index on patientId for medication history
    index('prescriptions_patient_id_date_prescribed_idx').on(
      table.patientId,
      table.datePrescribed.desc(),
    ),
    // Index on clinicId for clinic-wide queries
    index('prescriptions_clinic_id_idx').on(table.clinicId),
    // Index on doctorId for prescribing patterns
    index('prescriptions_doctor_id_idx').on(table.doctorId),
    // Index on status for active prescriptions
    index('prescriptions_status_idx').on(table.status),
    // Index for medical record linkage
    index('prescriptions_medical_record_id_idx').on(table.medicalRecordId),
  ],
);

export const prescriptionRelations = relations(prescription, ({ one }) => ({
  clinic: one(clinic, {
    fields: [prescription.clinicId],
    references: [clinic.id],
  }),
  patient: one(patient, {
    fields: [prescription.patientId],
    references: [patient.id],
  }),
  doctor: one(doctor, {
    fields: [prescription.doctorId],
    references: [doctor.id],
  }),
  medicalRecord: one(medicalRecord, {
    fields: [prescription.medicalRecordId],
    references: [medicalRecord.id],
  }),
}));

export type Prescription = typeof prescription.$inferSelect;

// Billing Transactions
export const billingTransaction = pgTable(
  'billing_transactions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clinicId: uuid('clinic_id')
      .notNull()
      .references(() => clinic.id, { onDelete: 'cascade' }),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patient.id, { onDelete: 'cascade' }),
    appointmentId: uuid('appointment_id').references(() => appointment.id, {
      onDelete: 'set null',
    }),
    invoiceNumber: text('invoice_number').notNull(),
    amountCents: integer('amount_cents').notNull(),
    taxCents: integer('tax_cents').default(0),
    discountCents: integer('discount_cents').default(0),
    totalCents: integer('total_cents').notNull(),
    paidCents: integer('paid_cents').default(0),
    balanceCents: integer('balance_cents').notNull(),
    status: billingStatusEnum('status').default('pending'),
    date: timestamp('date', { withTimezone: true, mode: 'date' }).notNull(),
    dueDate: timestamp('due_date', { withTimezone: true, mode: 'date' }),
    paidAt: timestamp('paid_at', { withTimezone: true, mode: 'date' }),
    paymentMethod: text('payment_method'),
    paymentReference: text('payment_reference'),
    description: text('description'),
    serviceCodes: text('service_codes').array(), // CPT codes
    diagnosisCodes: text('diagnosis_codes').array(), // ICD-10 codes
    insuranceProviderId: text('insurance_provider_id'),
    insuranceClaimId: text('insurance_claim_id'),
    notes: text('notes'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Index on clinicId with date DESC for financial reporting
    index('billing_transactions_clinic_id_date_idx').on(
      table.clinicId,
      table.date.desc(),
    ),
    // Index on patientId for patient billing history
    index('billing_transactions_patient_id_idx').on(table.patientId),
    // Composite index for status-based queries within clinic
    index('billing_transactions_clinic_id_status_idx').on(table.clinicId, table.status),
    // Index on appointmentId for appointment linkage
    index('billing_transactions_appointment_id_idx').on(table.appointmentId),
    // Unique invoice number per clinic
    unique('billing_transactions_clinic_id_invoice_number_unique').on(
      table.clinicId,
      table.invoiceNumber,
    ),
    // Index for financial reporting by date range
    index('billing_transactions_date_status_idx').on(table.date, table.status),
  ],
);

export const billingTransactionRelations = relations(billingTransaction, ({ one }) => ({
  clinic: one(clinic, {
    fields: [billingTransaction.clinicId],
    references: [clinic.id],
  }),
  patient: one(patient, {
    fields: [billingTransaction.patientId],
    references: [patient.id],
  }),
  appointment: one(appointment, {
    fields: [billingTransaction.appointmentId],
    references: [appointment.id],
  }),
}));

export type BillingTransaction = typeof billingTransaction.$inferSelect;
export type PatientGuardian = typeof patientGuardian.$inferSelect;

export type User = typeof user.$inferSelect;
export type Patient = typeof patient.$inferSelect;
