// src/seed/generators.ts

import { faker } from '@faker-js/faker';
import {
  type AppointmentInsert,
  type BillingTransactionInsert,
  type ClinicInsert,
  CONFIG,
  type DoctorInsert,
  type ExpenseCategoryInsert,
  type ExpenseInsert,
  type ExpenseSubcategoryInsert,
  type GrowthRecordInsert,
  generatePediatricBloodPressure,
  generatePediatricHeartRate,
  generatePediatricHeight,
  generatePediatricWeight,
  getDateWithinLastMonth,
  getRandomDecimal,
  getRandomEnumValue,
  getRandomInt,
  type ImmunizationInsert,
  type MedicalRecordInsert,
  type PatientGuardianInsert,
  type PatientInsert,
  type PrescriptionInsert,
  type UserInsert, // 💡 ASSUME you define this in config.ts for the base user table
  type UsersToClinicInsert,
  type VitalsRecordInsert,
} from './config'; // Import everything from the config file

// 💡 FIX 1: Define the temporary interface for type safety
interface ExpenseSubcategoryTemp extends ExpenseSubcategoryInsert {
  tempKey: string; // Used to map the inserted ID back in index.ts
  userId: string; // Carried forward for the final Expense linking
}

// Seed data generators
export class SeedDataGenerator {
  // --- Data Arrays ---
  clinics: ClinicInsert[] = [];
  doctors: DoctorInsert[] = [];
  patients: PatientInsert[] = [];
  appointments: AppointmentInsert[] = [];
  medicalRecords: MedicalRecordInsert[] = [];
  patientGuardians: PatientGuardianInsert[] = [];
  vitalsRecords: VitalsRecordInsert[] = [];
  growthRecords: GrowthRecordInsert[] = [];
  immunizations: ImmunizationInsert[] = [];
  prescriptions: PrescriptionInsert[] = [];
  billingTransactions: BillingTransactionInsert[] = [];
  expenseCategories: ExpenseCategoryInsert[] = [];
  // 💡 FIX 2: Use the temporary interface for the generator array
  expenseSubcategories: ExpenseSubcategoryTemp[] = [];
  expenses: ExpenseInsert[] = [];
  usersToClinics: UsersToClinicInsert[] = [];

  // --- ID Maps (To be populated during seeding) ---
  clinicIds: string[] = [];
  doctorIdsByClinic: Map<string, string[]> = new Map();
  patientIdsByClinic: Map<string, string[]> = new Map();
  // 💡 NEW: Separate User ID lists for clarity and linking
  systemUserIds: string[] = []; // Used for expense owners, admins, etc.
  doctorUserIds: string[] = []; // Used to link to the Doctor table
  patientUserIds: string[] = []; // Used to link to the Patient table
  clinicPatients: string[] = [];
  userIds: string[] = [];
  private invoiceCounter = 1000;
  // src/seed/generators.ts (Inside SeedDataGenerator class)

  generateUserIds() {
    // Clear existing arrays
    this.systemUserIds = [];
    this.doctorUserIds = [];
    this.patientUserIds = [];

    // 1. Generate System User IDs (admins, staff)
    for (let i = 0; i < CONFIG.systemUsersCount; i++) {
      this.systemUserIds.push(faker.string.uuid());
    }

    // 2. Generate Doctor User IDs
    const totalDoctors = CONFIG.numberOfClinics * CONFIG.doctorsPerClinic;
    for (let i = 0; i < totalDoctors; i++) {
      this.doctorUserIds.push(faker.string.uuid());
    }

    // 3. Generate Patient User IDs
    const totalPatients = CONFIG.numberOfClinics * CONFIG.patientsPerClinic;
    for (let i = 0; i < totalPatients; i++) {
      this.patientUserIds.push(faker.string.uuid());
    }
  }

  // Update this method to actually create UserInsert objects
  generateAllUsersForInsertion(): UserInsert[] {
    const allUsers: UserInsert[] = [];

    // System Users
    for (const id of this.systemUserIds) {
      const name = faker.person.fullName();
      allUsers.push({
        id,
        name,
        role: 'admin' as const,
        email: faker.internet.email({
          firstName: name.split(' ')[0],
          lastName: name.split(' ')[1],
        }),
        password: faker.internet.password(),
      });
    }

    // Doctor Users
    for (const id of this.doctorUserIds) {
      const name = faker.person.fullName({ sex: 'male' } as const);
      allUsers.push({
        id,
        name,
        role: 'doctor' as const,
        email: faker.internet.email({
          firstName: name.split(' ')[0],
          lastName: name.split(' ')[1],
        }),
        password: faker.internet.password(),
      });
    }

    // Patient Users
    for (const id of this.patientUserIds) {
      const name = faker.person.fullName({ sex: 'female' });
      allUsers.push({
        id,
        name,
        role: 'patient' as const,
        email: faker.internet.email({
          firstName: name.split(' ')[0],
          lastName: name.split(' ')[1],
        }),
        password: faker.internet.password(),
      });
    }

    return allUsers;
  }
  // ---

  generateClinics() {
    this.clinics = [];
    for (let i = 0; i < CONFIG.numberOfClinics; i++) {
      const clinicData: ClinicInsert = {
        name: `${faker.company.name()} Pediatric Clinic`,
        address: faker.location.streetAddress(),
        phone: faker.phone.number(),
        email: faker.internet.email(),
        timezone: faker.location.timeZone(),
      };
      this.clinics.push(clinicData);
    }
  }

  // ... (imports and class definition)

  generateDoctors() {
    this.doctors = [];
    this.doctorIdsByClinic.clear();
    const specialties = [
      'Pediatrics',
      'Pediatric Cardiology',
      'Pediatric Neurology',
      'Pediatric Endocrinology',
      'Pediatric Gastroenterology',
      'Neonatology',
      'Pediatric Surgery',
    ];

    let userIndex = 0;

    for (const clinicId of this.clinicIds) {
      this.doctorIdsByClinic.set(clinicId, []);

      for (let i = 0; i < CONFIG.doctorsPerClinic; i++) {
        const doctorUserId = this.doctorUserIds[userIndex];

        if (!doctorUserId) {
          console.error('Ran out of pre-generated Doctor User IDs!');
          return;
        }

        const doctorId = faker.string.uuid();
        // Store the new doctor ID for Appointment generation later
        this.doctorIdsByClinic.get(clinicId)?.push(doctorId);

        const doctorData: DoctorInsert = {
          // 💡 Ensure the primary key (id) is set here if Drizzle doesn't auto-generate
          // If the schema uses defaultRandom(), you can omit this line,
          // but we'll include it for safety since we're generating the ID anyway.
          id: doctorId,
          clinicId,
          userId: doctorUserId, // ✅ Correctly assigned for Foreign Key
          name: faker.person.fullName(),
          email: faker.internet.email(),
          phone: faker.phone.number(),
          licenseNumber: `MD${faker.string.numeric(6)}`,
          avatarImageUrl: faker.image.avatar(),
          availableFromWeekDay: 1,
          availableToWeekDay: 5,
          availableFromTime: '08:00:00',
          availableToTime: '17:00:00',
          specialty: specialties[getRandomInt(0, specialties.length - 1)] ?? '',
          appointmentPrice: getRandomInt(5000, 15_000), // Note: Changed to priceInCents as per schema convention
          isActive: true,
        };
        this.doctors.push(doctorData);
        userIndex += 1;
      }
    }
  }

  generatePatients() {
    this.patients = [];
    this.patientIdsByClinic.clear();
    this.clinicPatients = []; // 💡 FIX A: Clear the flat array here
    let userIndex = 0;

    for (const clinicId of this.clinicIds) {
      this.patientIdsByClinic.set(clinicId, []);

      for (let i = 0; i < CONFIG.patientsPerClinic; i++) {
        const patientUserId = this.patientUserIds[userIndex];

        if (!patientUserId) {
          console.error('Ran out of pre-generated Patient User IDs!');
          return;
        }

        const patientId = faker.string.uuid();
        this.patientIdsByClinic.get(clinicId)?.push(patientId);
        this.clinicPatients.push(patientId); // 💡 FIX B: Populate the flat list here

        const gender = getRandomEnumValue(['male', 'female'] as const);
        const dateOfBirth = faker.date.birthdate({
          min: 0,
          max: 18,
          mode: 'age',
        });

        const patientData: PatientInsert = {
          // 💡 Ensure the primary key (id) is set here
          id: patientId,
          clinicId,
          userId: patientUserId, // ✅ Correctly assigned for Foreign Key
          firstName: faker.person.firstName(gender === 'male' ? 'male' : 'female'),
          lastName: faker.person.lastName(),
          email: faker.internet.email(),
          phone: faker.phone.number(),
          address: faker.location.streetAddress(),
          dateOfBirth,
          image: faker.image.avatar(),
          bloodType: getRandomEnumValue([
            'A+',
            'A-',
            'B+',
            'B-',
            'O+',
            'O-',
            'AB+',
            'AB-',
          ]),
          allergies: faker.helpers
            .arrayElements(
              ['Penicillin', 'Peanuts', 'Dairy', 'Eggs', 'Latex', 'Bee Stings', 'Soy'],
              { min: 0, max: 3 },
            )
            .join(', '),
          chronicConditions: faker.helpers
            .arrayElements(
              [
                'Asthma',
                'Diabetes Type 1',
                'Eczema',
                'ADHD',
                'Epilepsy',
                'Celiac Disease',
              ],
              { min: 0, max: 2 },
            )
            .join(', '),
          emergencyContactName: faker.person.fullName(),
          emergencyContactPhone: faker.phone.number(),
          notes: faker.lorem.sentence(),
          isActive: true,
          gender,
        };
        this.patients.push(patientData);
        userIndex += 1;
      }
    }
  }
  generateAppointments() {
    this.appointments = [];
    for (const clinicId of this.clinicIds) {
      const clinicDoctors = this.doctorIdsByClinic.get(clinicId) || [];

      // ⚠️ Check if there are doctors available for the clinic
      if (clinicDoctors.length === 0) {
        console.warn(`Skipping appointments for clinic ${clinicId}: No doctors found.`);
        return;
      }

      for (const patientId of this.clinicPatients) {
        for (let i = 0; i < CONFIG.appointmentsPerPatient; i++) {
          const appointmentDate = faker.date.future({ years: 0.5 });
          appointmentDate.setHours(getRandomInt(8, 16), getRandomInt(0, 3) * 15, 0, 0);

          // ✅ FIX: Select a single random doctor ID from the array
          const randomDoctorId = clinicDoctors[getRandomInt(0, clinicDoctors.length - 1)];

          const appointmentData: AppointmentInsert = {
            clinicId,
            patientId,
            // ➡️ ASSIGN THE SINGLE RANDOM ID
            doctorId: randomDoctorId ?? '',
            date: appointmentDate,
            durationMinutes: getRandomInt(15, 60),
            status: getRandomEnumValue([
              'scheduled',
              'confirmed',
              'in_progress',
              'completed',
              'cancelled',
              'no_show',
            ] as const),
            type: getRandomEnumValue([
              'consultation',
              'follow_up',
              'vaccination',
              'well_child_check',
              'sick_visit',
              'emergency',
            ]),
            reason: faker.lorem.sentence(),
            notes: faker.lorem.paragraph(),
            appointmentPrice: getRandomInt(3000, 12_000),
          };
          this.appointments.push(appointmentData);
        }
      }
    }
  }

  generateMedicalRecords() {
    this.medicalRecords = [];

    // Loop over the actual inserted Clinic UUIDs
    for (const clinicId of this.clinicIds) {
      const clinicPatients = this.patientIdsByClinic.get(clinicId) || [];
      const clinicDoctors = this.doctorIdsByClinic.get(clinicId) || [];

      // ⚠️ Check for dependencies
      if (clinicDoctors.length === 0) {
        return; // Skip if no doctors
      }
      if (clinicPatients.length === 0) {
        return; // Skip if no patients
      }

      // Filter appointments for this specific clinic (using the actual UUID)
      const clinicAppointments = this.appointments.filter((a) => a.clinicId === clinicId);

      for (const patientId of this.clinicPatients) {
        const patientAppointments = clinicAppointments.filter(
          (a) => a.patientId === patientId,
        );

        // Determine which appointments will get records.
        // Use the minimum of (records required) or (appointments available).
        const recordsToGenerate = Math.min(
          CONFIG.medicalRecordsPerPatient,
          patientAppointments.length,
        );

        for (let i = 0; i < recordsToGenerate; i++) {
          // Use a valid appointment if available, otherwise use null
          const appointment = patientAppointments[i] || null;
          // Get a random doctor ID from the clinic's pool
          const randomDoctorId = clinicDoctors[getRandomInt(0, clinicDoctors.length - 1)];

          const encounterDate = appointment?.date || getDateWithinLastMonth();

          const medicalRecordData: MedicalRecordInsert = {
            // ✅ FIX: Use the actual clinicId UUID from the loop
            clinicId,
            patientId,
            // ✅ FIX: Assign a single random doctor ID
            doctorId: randomDoctorId ?? '',

            // The appointment ID will only be set if an appointment exists at index i
            appointmentId: appointment?.id,

            diagnosis: faker.helpers.arrayElement([
              'Acute Otitis Media',
              'Upper Respiratory Infection',
              'Bronchiolitis',
              'Asthma Exacerbation',
              'Gastroenteritis',
              'Viral Pharyngitis',
              'Conjunctivitis',
              'Urinary Tract Infection',
              'Cellulitis',
              'Febrile Seizure',
            ]),
            symptoms: faker.helpers
              .arrayElements(
                [
                  'Fever',
                  'Cough',
                  'Runny Nose',
                  'Sore Throat',
                  'Ear Pain',
                  'Vomiting',
                  'Diarrhea',
                  'Rash',
                ],
                { min: 1, max: 4 },
              )
              .join(', '),
            treatment: faker.lorem.paragraph(),
            medications: faker.helpers
              .arrayElements(
                [
                  'Amoxicillin',
                  'Acetaminophen',
                  'Ibuprofen',
                  'Albuterol',
                  'Antihistamine',
                ],
                { min: 0, max: 2 },
              )
              .join(', '),
            encounterDate,
            subjective: faker.lorem.paragraph(),
            objective: faker.lorem.paragraph(),
            assessment: faker.lorem.paragraph(),
            plan: faker.lorem.paragraph(),
            notes: faker.lorem.paragraph(),
            attachments: JSON.stringify([faker.image.url(), faker.image.url()]),
            followUpDate: faker.date.future({ years: 0.5 }),
          };
          this.medicalRecords.push(medicalRecordData);
        }
      }
    }
  }
  generatePatientGuardians() {
    this.patientGuardians = [];

    // Iterate over the actual clinic IDs captured from the DB
    for (const _clinicId of this.clinicIds) {
      // Get the actual patient IDs (UUIDs) for this clinic

      for (const patientId of this.clinicPatients) {
        // Primary guardian
        const primaryGuardian: PatientGuardianInsert = {
          patientId, // ✅ Use the actual patient UUID
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          relationship: 'mother' as const,
          phone: faker.phone.number(),
          email: faker.internet.email(),
          address: faker.location.streetAddress(),
          isPrimary: true,
          contactPreference: getRandomEnumValue([
            'phone',
            'email',
            'sms',
            'whatsapp',
          ] as const),
          canPickUpChild: true,
          emergencyContact: true,
          notes: faker.lorem.sentence(),
        };
        this.patientGuardians.push(primaryGuardian);

        // Secondary guardian
        const secondaryGuardian: PatientGuardianInsert = {
          patientId, // ✅ Use the actual patient UUID
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          relationship: getRandomEnumValue([
            'father',
            'grandparent',
            'guardian',
            'sibling',
            'other',
          ] as const),
          phone: faker.phone.number(),
          email: faker.internet.email(),
          address: faker.location.streetAddress(),
          isPrimary: false,
          contactPreference: getRandomEnumValue([
            'phone',
            'email',
            'sms',
            'whatsapp',
          ] as const),
          canPickUpChild: getRandomInt(0, 1) === 1,
          emergencyContact: getRandomInt(0, 1) === 1,
          notes: faker.lorem.sentence(),
        };
        this.patientGuardians.push(secondaryGuardian);
      }
    }
  }
  generateVitalsRecords() {
    this.vitalsRecords = [];

    for (const medicalRecord of this.medicalRecords) {
      if (!(medicalRecord.patientId && medicalRecord.clinicId)) {
        return;
      }

      // Find patient info for age-appropriate vitals using the DB-generated ID
      const patient = this.patients.find((p) => p.id === medicalRecord.patientId);

      // This check is now crucial. If patient is not found, the mapping failed.
      if (!patient?.dateOfBirth) {
        // console.warn(`Could not find full patient data for ID: ${medicalRecord.patientId}`);
        return;
      }

      const today = new Date();
      const birthDate = new Date(patient.dateOfBirth);
      // Calculate age in years
      const ageYears = today.getFullYear() - birthDate.getFullYear();

      // Simple age calculation is sufficient for seed data
      // (ageYears logic removed for brevity but assumed correct)

      const bp = generatePediatricBloodPressure(ageYears);
      const height = generatePediatricHeight(ageYears);
      const weight = generatePediatricWeight(ageYears);

      const vitalsData: VitalsRecordInsert = {
        clinicId: medicalRecord.clinicId,
        patientId: medicalRecord.patientId,
        medicalRecordId: medicalRecord.id,
        appointmentId: medicalRecord.appointmentId,
        doctorId: medicalRecord.doctorId,
        recordedAt: medicalRecord.encounterDate || new Date(),
        heightCm: height,
        weightKg: weight,
        headCircumferenceCm: getRandomDecimal(40, 55),
        temperatureC: getRandomDecimal(36.5, 38.5),
        heartRateBpm: generatePediatricHeartRate(ageYears),
        respiratoryRateBpm: getRandomInt(12, 40),
        oxygenSaturation: getRandomInt(95, 100),
        systolicBp: bp.systolic,
        diastolicBp: bp.diastolic,
        heightPercentile: getRandomDecimal(10, 90),
        weightPercentile: getRandomDecimal(10, 90),
        headCircumferencePercentile: getRandomDecimal(10, 90),
        bmiPercentile: getRandomDecimal(10, 90),
        temperatureStatus: getRandomEnumValue([
          'normal',
          'elevated',
          'critical',
        ] as const),
        heartRateStatus: getRandomEnumValue(['normal', 'elevated', 'critical'] as const),
        respiratoryStatus: getRandomEnumValue([
          'normal',
          'elevated',
          'critical',
        ] as const),
        notes: faker.lorem.sentence(),
        recordedBy: `Nurse ${faker.person.firstName()}`,
      };
      this.vitalsRecords.push(vitalsData);
    }
  }

  generateGrowthRecords() {
    // 1. Initialize the array to prevent duplicate data on multiple calls.
    this.growthRecords = [];

    for (const patient of this.patients) {
      // Safety check to ensure required foreign keys and DOB exist.
      if (!(patient.clinicId && patient.dateOfBirth)) {
        return;
      }

      const birthDate = new Date(patient.dateOfBirth);

      for (let i = 0; i < CONFIG.growthRecordsPerPatient; i++) {
        // Generate a random age for the record, up to 18 years (216 months).
        const ageMonths = getRandomInt(0, 216);

        // Calculate the record date based on the birth date + age months.
        const recordDate = new Date(birthDate);
        recordDate.setMonth(recordDate.getMonth() + ageMonths);

        const ageYears = ageMonths / 12;
        const height = generatePediatricHeight(ageYears);
        const weight = generatePediatricWeight(ageYears);

        const growthData: GrowthRecordInsert = {
          clinicId: patient.clinicId,
          patientId: patient.id ?? '', // Uses the temporary/placeholder patient ID
          dateRecorded: recordDate,
          patientAgeMonths: ageMonths,
          ageInDays: Math.round(ageMonths * 30.44), // Rounded for cleanliness
          heightCm: height,
          weightKg: weight,
          headCircumferenceCm: getRandomDecimal(40, 55),
          heightPercentile: getRandomDecimal(10, 90),
          weightPercentile: getRandomDecimal(10, 90),
          headCircumferencePercentile: getRandomDecimal(10, 90),
          bmiPercentile: getRandomDecimal(10, 90),
          heightZScore: getRandomDecimal(-2, 2),
          weightZScore: getRandomDecimal(-2, 2),
          bmiZScore: getRandomDecimal(-2, 2),
          heightVelocityCmPerYear: getRandomDecimal(5, 12),
          weightVelocityKgPerYear: getRandomDecimal(2, 5),
          growthStatus: getRandomEnumValue([
            'normal',
            'underweight',
            'overweight',
            'stunted',
            'wasted',
          ]),
          notes: faker.lorem.sentence(),
          recordedBy: `Dr. ${faker.person.lastName()}`,
        };
        this.growthRecords.push(growthData);
      }
    }
  }
  generateImmunizations() {
    // 💡 FIX 1: Initialize the array
    this.immunizations = [];

    const vaccines = [
      { name: 'DTaP', code: '20', manufacturer: 'Sanofi', doses: 5 },
      { name: 'Hepatitis B', code: '08', manufacturer: 'Merck', doses: 3 },
      { name: 'Polio (IPV)', code: '10', manufacturer: 'Sanofi', doses: 4 },
      { name: 'MMR', code: '03', manufacturer: 'Merck', doses: 2 },
      { name: 'Varicella', code: '21', manufacturer: 'Merck', doses: 2 },
      { name: 'Hepatitis A', code: '52', manufacturer: 'GSK', doses: 2 },
      { name: 'Rotavirus', code: '116', manufacturer: 'GSK', doses: 3 },
      {
        name: 'Pneumococcal (PCV13)',
        code: '133',
        manufacturer: 'Pfizer',
        doses: 4,
      },
      { name: 'Hib', code: '48', manufacturer: 'Sanofi', doses: 4 },
      { name: 'Influenza', code: '141', manufacturer: 'Various', doses: 1 },
    ];

    for (const patient of this.patients) {
      // 💡 The patient.id check here is safe if generatePatients assigned a temporary UUID.
      if (!(patient.id && patient.clinicId && patient.dateOfBirth)) {
        return;
      }

      const birthDate = new Date(patient.dateOfBirth);
      const clinicDoctors = this.doctorIdsByClinic.get(patient.clinicId) || [];

      // 💡 FIX 2: Check for available doctors
      if (clinicDoctors.length === 0) {
        console.warn(
          `Skipping immunizations for clinic ${patient.clinicId}: No doctors found.`,
        );
        return;
      }

      for (let i = 0; i < CONFIG.immunizationsPerPatient; i++) {
        const vaccine = vaccines[getRandomInt(0, vaccines.length - 1)];
        if (!vaccine) {
          continue;
        }

        const doseNumber = getRandomInt(1, vaccine.doses);
        const adminDate = new Date(birthDate);
        adminDate.setMonth(adminDate.getMonth() + getRandomInt(2, 60));

        // 💡 FIX 3: Ensure doctorId is pulled safely
        const administeringDoctorId =
          clinicDoctors[getRandomInt(0, clinicDoctors.length - 1)];

        const immunizationData: ImmunizationInsert = {
          clinicId: patient.clinicId,
          patientId: patient.id, // This is the temporary ID from generatePatients
          vaccineName: vaccine.name,
          vaccineCode: vaccine.code,
          manufacturer: vaccine.manufacturer,
          lotNumber: `LOT${faker.string.numeric(6)}`,
          dateAdministered: adminDate,
          // ✅ Use the safely retrieved doctor ID
          administeringDoctorId,
          status: getRandomEnumValue([
            'administered',
            'scheduled',
            'missed',
            'contraindicated',
            'not_due',
          ] as const),
          nextDueDate: new Date(adminDate.getFullYear() + 1, adminDate.getMonth()),
          doseNumber,
          totalDoses: vaccine.doses,
          route: getRandomEnumValue(['IM', 'SC', 'Oral', 'Nasal']),
          site: getRandomEnumValue([
            'Left Arm',
            'Right Arm',
            'Left Thigh',
            'Right Thigh',
          ]),
          adverseReactions: getRandomInt(0, 1) === 1 ? 'Mild fever' : null,
          notes: faker.lorem.sentence(),
          attachmentUrl: faker.image.url(),
        };
        this.immunizations.push(immunizationData);
      }
    }
  }

  generatePrescriptions() {
    this.prescriptions = []; // 💡 FIX 1: Initialize the array
    const medications = [
      {
        name: 'Amoxicillin',
        generic: 'Amoxicillin',
        code: '0002-0855',
        dosage: '250mg',
      },
      {
        name: 'Azithromycin',
        generic: 'Azithromycin',
        code: '0006-0704',
        dosage: '200mg/5mL',
      },
      {
        name: 'Albuterol',
        generic: 'Albuterol sulfate',
        code: '0173-0705',
        dosage: '2.5mg/3mL',
      },
      {
        name: 'Fluticasone',
        generic: 'Fluticasone propionate',
        code: '0173-0696',
        dosage: '50mcg',
      },
      {
        name: 'Ibuprofen',
        generic: 'Ibuprofen',
        code: '0009-3163',
        dosage: '100mg/5mL',
      },
      {
        name: 'Acetaminophen',
        generic: 'Acetaminophen',
        code: '0009-3164',
        dosage: '160mg/5mL',
      },
      {
        name: 'Cetirizine',
        generic: 'Cetirizine HCl',
        code: '0006-3810',
        dosage: '5mg/5mL',
      },
      {
        name: 'Omeprazole',
        generic: 'Omeprazole',
        code: '0006-3245',
        dosage: '10mg',
      },
    ];

    for (const patient of this.patients) {
      if (!(patient.id && patient.clinicId)) {
        return;
      }

      const clinicDoctors = this.doctorIdsByClinic.get(patient.clinicId) || [];
      const patientMedicalRecords = this.medicalRecords.filter(
        (mr) => mr.patientId === patient.id,
      );

      // 💡 Safety check for Doctor IDs
      if (clinicDoctors.length === 0) {
        // console.warn(`Skipping prescriptions for patient ${patient.id}: No doctors found.`);
        return;
      }

      for (let i = 0; i < CONFIG.prescriptionsPerPatient; i++) {
        const medication = medications[getRandomInt(0, medications.length - 1)];
        if (!medication) {
          continue;
        }

        let medicalRecordId: string | undefined;

        // 💡 FIX 2: Only try to assign a medical record if one exists
        if (patientMedicalRecords.length > 0) {
          // Select a random medical record
          const medicalRecord =
            patientMedicalRecords[getRandomInt(0, patientMedicalRecords.length - 1)];
          medicalRecordId = medicalRecord?.id;
        }

        // Safely select a random doctor ID
        const doctorId = clinicDoctors[getRandomInt(0, clinicDoctors.length - 1)];
        const prescriptionData: PrescriptionInsert = {
          clinicId: patient.clinicId,
          patientId: patient.id,
          doctorId: doctorId ?? '',
          medicalRecordId,
          medicationName: medication.name,
          genericName: medication.generic,
          medicationCode: medication.code,
          dosage: medication.dosage,
          frequency: getRandomEnumValue([
            'once daily',
            'twice daily',
            'three times daily',
            'as needed',
          ]),
          route: getRandomEnumValue(['Oral', 'Topical', 'Inhalation', 'Rectal']),
          durationDays: getRandomInt(5, 14),
          quantity: `${getRandomInt(30, 60)} tablets`,
          refills: getRandomInt(0, 2),
          instructions: 'Take with food',
          specialInstructions: 'Shake well before use',
          datePrescribed: getDateWithinLastMonth(),
          status: getRandomEnumValue([
            'active',
            'completed',
            'cancelled',
            'expired',
          ] as const),
          isControlledSubstance: false,
          warnings: 'May cause drowsiness',
          notes: faker.lorem.sentence(),
        };
        this.prescriptions.push(prescriptionData);
      }
    }
  }

  generateBillingTransactions() {
    this.billingTransactions = []; // 💡 FIX 1: Initialize the array
    for (const appointment of this.appointments) {
      if (!(appointment.clinicId && appointment.patientId)) {
        continue; // Use continue to skip to the next iteration
      }

      const amount = appointment.appointmentPrice || getRandomInt(3000, 12_000);
      const tax = Math.round(amount * 0.08);
      const discount = getRandomInt(0, 500);
      const total = amount + tax - discount;
      const paid = getRandomInt(0, total);
      const balance = total - paid;

      // ✅ FIX A: Get the current ID
      const currentInvoiceId = this.invoiceCounter;

      // ✅ FIX B: IMMEDIATELY increment the counter for the next transaction
      this.invoiceCounter += 1;

      const billingData: BillingTransactionInsert = {
        clinicId: appointment.clinicId,
        patientId: appointment.patientId,
        appointmentId: appointment.id, // This will be undefined/placeholder unless mapped back
        invoiceNumber: `INV-${currentInvoiceId}`,
        amountCents: amount,
        taxCents: tax,
        discountCents: discount,
        totalCents: total,
        paidCents: paid,
        balanceCents: balance,
        status: getRandomEnumValue([
          'pending',
          'paid',
          'partially_paid',
          'cancelled',
          'refunded',
        ] as const),
        date: appointment.date || new Date(),
        dueDate: new Date(
          (appointment.date || new Date()).getTime() + 30 * 24 * 60 * 60 * 1000,
        ),
        paidAt: paid > 0 ? new Date() : null,
        paymentMethod:
          paid > 0
            ? getRandomEnumValue(['credit_card', 'cash', 'insurance', 'check'])
            : null,
        paymentReference: paid > 0 ? `REF${faker.string.numeric(8)}` : null,
        description: `Appointment with Dr. ${appointment.doctorId}`,
        serviceCodes: ['99213', '90460'],
        diagnosisCodes: ['J06.9', 'H66.9'],
        insuranceProviderId:
          getRandomInt(0, 1) === 1 ? `INS${faker.string.numeric(6)}` : null,
        insuranceClaimId:
          getRandomInt(0, 1) === 1 ? `CLM${faker.string.numeric(8)}` : null,
        notes: faker.lorem.sentence(),
      };
      this.billingTransactions.push(billingData);
    }
  }

  // --- EXPENSE GENERATION FIXES ---

  generateExpenseCategories() {
    // 💡 FIX 1: Initialize the array
    this.expenseCategories = [];

    // 💡 Use the generated system user IDs
    const systemUserIds = this.systemUserIds; // Use a more distinct name
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];

    // Safety check
    if (systemUserIds.length === 0) {
      console.warn('Cannot generate expense categories: No system users found.');
      return;
    }

    // ✅ FIX: Iterate over the array that is actually populated (systemUserIds)
    for (const userId of systemUserIds) {
      for (let i = 0; i < CONFIG.expenseCategoriesPerUser; i++) {
        const categoryData: ExpenseCategoryInsert = {
          // ✅ Correctly assigned userId
          userId,
          name: `${faker.helpers.arrayElement([
            'Medical Supplies',
            'Office Supplies',
            'Utilities',
            'Staff Salaries',
            'Equipment Maintenance',
            'Insurance',
            'Marketing',
            'Professional Fees',
            'Rent',
            'Software Subscriptions',
          ])} ${i}`, // Append index for uniqueness across one user's categories
          // ✅ Add required fields that were missing or implicit
          color: colors[getRandomInt(0, colors.length - 1)] ?? '',
        };
        this.expenseCategories.push(categoryData);
      }
    }
    console.log(`Generated ${this.expenseCategories.length} expense categories.`);
  }

  generateExpenseSubcategories(categoryIdMap: Map<string, string>) {
    // 💡 FIX 1: Initialize the array
    this.expenseSubcategories = []; // Now correctly uses ExpenseSubcategoryTemp[]

    for (const category of this.expenseCategories) {
      const categoryTempKey = category.userId + category.name;
      const expenseCategoryId = categoryIdMap.get(categoryTempKey);

      if (!expenseCategoryId) {
        return;
      }

      for (let i = 0; i < CONFIG.subcategoriesPerCategory; i++) {
        const subcategoryName = faker.helpers.arrayElement([
          'Vaccines',
          'Medications',
          'Bandages',
          'Lab Equipment',
          'Cleaning Supplies',
          'Stationery',
          'Electricity',
          'Water',
          'Internet',
          'Phone',
        ]);

        const tempSubcategoryKey = subcategoryName + expenseCategoryId;

        const subcategoryData: ExpenseSubcategoryInsert = {
          expenseCategoryId, // ✅ Use the real inserted UUID
          name: subcategoryName,
          color: category.color || '#000000',
        };

        // 💡 FIX 3: Construct the object using the ExpenseSubcategoryTemp interface
        const subcategoryTemp: ExpenseSubcategoryTemp = {
          ...subcategoryData,
          tempKey: tempSubcategoryKey,
          userId: category.userId,
        };

        // This is safe because the array type was changed to ExpenseSubcategoryTemp[]
        this.expenseSubcategories.push(subcategoryTemp);
      }
    }
  }

  generateExpenses(subcategoryIdMap: Map<string, string>) {
    // 💡 FIX 1: Initialize the array
    this.expenses = [];

    for (const subcategory of this.expenseSubcategories) {
      // 💡 FIX 2: Safely access properties as the array is of type ExpenseSubcategoryTemp
      const subcategoryTempKey = subcategory.tempKey;
      const userId = subcategory.userId;

      const expenseSubcategoryId = subcategoryIdMap.get(subcategoryTempKey);

      if (!(expenseSubcategoryId && userId)) {
        return;
      }

      for (let i = 0; i < CONFIG.expensesPerSubcategory; i++) {
        const expenseData: ExpenseInsert = {
          userId, // ✅ Use the carried-forward User ID
          expenseSubcategoryId, // ✅ Use the real inserted UUID
          amount: getRandomDecimal(50, 1000),
          date: faker.date.past({ years: 1 }),
        };
        this.expenses.push(expenseData);
      }
    }
  }

  // --- MISSING USER TO CLINIC SEED ---

  generateUsersToClinics() {
    this.usersToClinics = [];

    // System users (Admin, Staff) need to be linked to clinics
    const systemUserIds = this.systemUserIds;
    const roles = ['admin', 'nurse', 'receptionist', 'billing_specialist'];

    if (systemUserIds.length === 0 || this.clinicIds.length === 0) {
      console.warn('Skipping usersToClinics: Missing System User or Clinic IDs.');
      return;
    }

    for (const clinicId of this.clinicIds) {
      systemUserIds.forEach((userId, index) => {
        // Assign roles in a round-robin fashion for variety
        const role = roles[index % roles.length];

        const userToClinicData: UsersToClinicInsert = {
          userId,
          clinicId,
          role: role ?? '',
          permissions: ['read', 'write'], // Base permissions
        };
        this.usersToClinics.push(userToClinicData);
      });
    }
  }
} // End of SeedDataGenerator class
