import 'dotenv/config';
// src/seed/index.ts

import { db } from '../'; // Your Drizzle database instance
import {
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
import { SeedDataGenerator } from './generators';

// --- Seeding Logic ---

async function seed() {
  const generator = new SeedDataGenerator();
  console.log('Starting database seed...');

  try {
    // 0. GENERATE ALL USER IDs FIRST
    generator.generateUserIds(); // 🔥 NEW: Generate the IDs
    console.log(`Generated:
			${generator.systemUserIds.length} system users,
			${generator.doctorUserIds.length} doctor users,
			${generator.patientUserIds.length} patient users`);

    // 1. CREATE BASE USER RECORDS
    const allUsers = generator.generateAllUsersForInsertion();
    console.log('Inserting base user records...');

    if (allUsers.length > 0) {
      await db.insert(user).values(allUsers);
      console.log(`✅ Inserted ${allUsers.length} base user records.`);
    }

    // 2. Generate Clinic Data
    generator.generateClinics();
    console.log('Inserting clinics...');

    // 3. Insert Clinics and CAPTURE the Database-Generated UUIDs
    const insertedClinics = await db.insert(clinic).values(generator.clinics).returning({
      id: clinic.id,
    });

    if (insertedClinics.length === 0) {
      throw new Error('Failed to insert clinics or retrieve clinic IDs.');
    }

    // 4. Store the actual UUIDs for foreign key use
    generator.clinicIds = insertedClinics.map((c) => c.id);
    console.log(`✅ Inserted ${generator.clinicIds.length} clinics.`);

    // 5. Generate Doctor Data using the captured Clinic UUIDs
    generator.generateDoctors();

    if (generator.doctors.length === 0) {
      throw new Error('Doctor data array is empty after generation.');
    }
    // 5. Insert Doctors and CAPTURE the Database-Generated UUIDs
    console.log('Inserting doctors...');
    const insertedDoctors = await db.insert(doctor).values(generator.doctors).returning({
      id: doctor.id,
      clinicId: doctor.clinicId,
    });

    // 6. Update internal map with the real UUIDs
    generator.doctorIdsByClinic.clear();
    for (const d of insertedDoctors) {
      // FIX 1: Use `const` instead of `let` (Biome linting fix)
      const clinicDoctorIds = generator.doctorIdsByClinic.get(d.clinicId) || [];
      if (d.clinicId && d.id) {
        clinicDoctorIds.push(d.id);
        generator.doctorIdsByClinic.set(d.clinicId, clinicDoctorIds);
      }
    }
    console.log(`✅ Inserted ${insertedDoctors.length} doctors.`);

    // 7. Generate Patient Data using the captured Clinic UUIDs
    generator.generatePatients();

    if (generator.patients.length === 0) {
      throw new Error('Patient data array is empty after generation.');
    }

    // 8. Insert Patients and CAPTURE the Database-Generated UUIDs
    console.log('Inserting patients...');
    const insertedPatients = await db
      .insert(patient)
      .values(generator.patients)
      .returning({
        id: patient.id,
        clinicId: patient.clinicId,
      });

    // 9. Update internal map with the real UUIDs
    generator.patientIdsByClinic.clear();
    // Removed unused `patientIdMap` (TS/Biome linting fix)
    insertedPatients.forEach((p, index) => {
      // FIX 2 (Line 104): Accessing generator.patients[index] needs a check
      const generatedPatient = generator.patients[index];
      // FIX 3 (Line 108): Use `const` instead of `let` (Biome linting fix)
      const clinicPatientIds = generator.patientIdsByClinic.get(p.clinicId) || [];

      if (p.clinicId && p.id && generatedPatient) {
        // Map the patient data back to include the real ID for subsequent generators
        generatedPatient.id = p.id;

        clinicPatientIds.push(p.id);
        generator.patientIdsByClinic.set(p.clinicId, clinicPatientIds);
      }
    });
    console.log(`✅ Inserted ${insertedPatients.length} patients.`);

    // --- DEPENDENT TABLES (APPOINTMENTS, MEDICAL RECORDS, etc.) ---

    // 10. Generate Appointments (Requires: Doctors and Patients)
    generator.generateAppointments();
    console.log('Inserting appointments...');
    const insertedAppointments = await db
      .insert(appointment)
      .values(generator.appointments)
      .returning({
        id: appointment.id,
      });
    // NOTE: Map back appointment IDs if needed by Billing. Skipping for now as Drizzle usually doesn't need it.
    console.log(`✅ Inserted ${insertedAppointments.length} appointments.`);

    // 11. Generate Medical Records (Requires: Doctors, Patients, Appointments)
    generator.generateMedicalRecords();
    console.log('Inserting medical records...');
    const insertedMedicalRecords = await db
      .insert(medicalRecord)
      .values(generator.medicalRecords)
      .returning({
        id: medicalRecord.id,
      });

    // FIX 4 (Line 138): Object is possibly 'undefined' on medicalRecord
    insertedMedicalRecords.forEach((mr, index) => {
      // Use a check to prevent TS2532 error
      if (generator.medicalRecords[index]) {
        generator.medicalRecords[index].id = mr.id;
      }
    });

    console.log(`✅ Inserted ${insertedMedicalRecords.length} medical records.`);

    // 12. Generate & Insert Patient Guardians (Requires: Patients)
    generator.generatePatientGuardians();
    console.log('Inserting patient guardians...');
    await db.insert(patientGuardian).values(generator.patientGuardians);
    console.log(`✅ Inserted ${generator.patientGuardians.length} patient guardians.`);

    // 13. Generate & Insert Vitals Records (Requires: Medical Records, Patients)
    generator.generateVitalsRecords();
    console.log('Inserting vitals records...');
    await db.insert(vitalsRecord).values(generator.vitalsRecords);
    console.log(`✅ Inserted ${generator.vitalsRecords.length} vitals records.`);

    // 14. Generate & Insert Growth Records (Requires: Patients)
    generator.generateGrowthRecords();
    console.log('Inserting growth records...');
    await db.insert(growthRecord).values(generator.growthRecords);
    console.log(`✅ Inserted ${generator.growthRecords.length} growth records.`);

    // 15. Generate & Insert Immunizations (Requires: Doctors, Patients)
    generator.generateImmunizations();
    console.log('Inserting immunizations...');
    await db.insert(immunization).values(generator.immunizations);
    console.log(`✅ Inserted ${generator.immunizations.length} immunizations.`);

    // 16. Generate & Insert Prescriptions (Requires: Doctors, Patients, Medical Records)
    generator.generatePrescriptions();
    console.log('Inserting prescriptions...');
    await db.insert(prescription).values(generator.prescriptions);
    console.log(`✅ Inserted ${generator.prescriptions.length} prescriptions.`);

    // 17. Generate & Insert Billing Transactions (Requires: Appointments, Patients)
    generator.generateBillingTransactions();
    console.log('Inserting billing transactions...');
    await db.insert(billingTransaction).values(generator.billingTransactions);
    console.log(
      `✅ Inserted ${generator.billingTransactions.length} billing transactions.`,
    );

    // 18. Generate & Insert Expense Categories (Requires: System Users)
    generator.generateExpenseCategories(); // FIX 5 (Line 202/203): Ensure generator.expenseCategories is cleared/defined
    console.log('Inserting expense categories...');
    const insertedCategories = await db
      .insert(expenseCategory)
      .values(generator.expenseCategories)
      .returning({ id: expenseCategory.id });

    // Map inserted IDs back to the generator array (required for subcategories)
    const categoryIdMap = new Map<string, string>();
    insertedCategories.forEach((ic, index) => {
      // FIX 6 (Line 202/203): Object is possibly 'undefined'
      const generatedCategory = generator.expenseCategories[index];
      if (generatedCategory) {
        const tempKey = generatedCategory.userId + generatedCategory.name;
        categoryIdMap.set(tempKey, ic.id);
      }
    });
    console.log(`✅ Inserted ${insertedCategories.length} expense categories.`);

    // 19. Generate & Insert Expense Subcategories (Requires: Expense Categories)
    // FIX 7 (Line 209): Pass the required ID map (TS2554 fix)
    generator.generateExpenseSubcategories(categoryIdMap);
    console.log('Inserting expense subcategories...');
    const insertedSubcategories = await db
      .insert(expenseSubcategory)
      .values(generator.expenseSubcategories)
      .returning({ id: expenseSubcategory.id });

    // Map inserted IDs back to the generator array (required for expenses)
    const subcategoryIdMap = new Map<string, string>();
    insertedSubcategories.forEach((is, index) => {
      // FIX 8 (Line 221/222): Object is possibly 'undefined'
      const generatedSubcategory = generator.expenseSubcategories[index];
      if (generatedSubcategory) {
        const tempKey =
          generatedSubcategory.name + generatedSubcategory.expenseCategoryId;
        subcategoryIdMap.set(tempKey, is.id);
      }
    });
    console.log(`✅ Inserted ${insertedSubcategories.length} expense subcategories.`);

    // 20. Generate & Insert Expenses (Requires: Expense Subcategories, Users)
    // FIX 9 (Line 230): Pass the required ID map (TS2554 fix)
    generator.generateExpenses(subcategoryIdMap);
    console.log('Inserting expenses...');
    await db.insert(expense).values(generator.expenses);
    console.log(`✅ Inserted ${generator.expenses.length} expenses.`);

    if (generator.generateUsersToClinics) {
      // 21. Generate & Insert Users To Clinics (Requires: System Users, Clinics)
      // FIX 10 (Line 236): Call the correct method name `generateUsersToClinics()`
      generator.generateUsersToClinics();
      console.log('Inserting users to clinics associations...');
      await db.insert(usersToClinic).values(generator.usersToClinics);
      console.log(
        `✅ Inserted ${generator.usersToClinics.length} user-clinic associations.`,
      );
    }

    console.log('Database seeding complete! 🥳');
  } catch (e) {
    console.error('Error seeding database:', e);
    // You can re-throw the error here if you want Bun to exit with a non-zero code
    // throw e;
  }
}

seed();
