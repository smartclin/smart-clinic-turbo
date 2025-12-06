import { eq } from 'drizzle-orm';
import db from '..';
import { appointment, doctor, patient } from '../schema';

export const appointmentQueries = {
  // ---------------------------------------------------------------------------
  // DOCTOR
  // ---------------------------------------------------------------------------
  findDoctorById: (doctorId: string) =>
    db.query.doctor.findFirst({
      where: eq(doctor.id, doctorId),
    }),

  findAppointmentsByDoctor: (doctorId: string) =>
    db.query.appointment.findMany({
      where: eq(appointment.doctorId, doctorId),
    }),

  // ---------------------------------------------------------------------------
  // CREATE APPOINTMENT (fixed real implementation)
  // ---------------------------------------------------------------------------
  createAppointment: (data: {
    patientId: string;
    doctorId: string;
    clinicId: string;
    date: Date;
    appointmentPrice: number;
    type?: string;
  }) =>
    db
      .insert(appointment)
      .values({
        ...data,
        type: data.type ?? 'consultation',
      })
      .returning(),

  // ---------------------------------------------------------------------------
  // BASIC CRUD
  // ---------------------------------------------------------------------------
  findAppointmentById: (id: string) =>
    db.query.appointment.findFirst({
      where: eq(appointment.id, id),
    }),

  deleteAppointmentById: (id: string) =>
    db.delete(appointment).where(eq(appointment.id, id)),

  // ---------------------------------------------------------------------------
  // FETCH PATIENTS / DOCTORS
  // ---------------------------------------------------------------------------
  async getPatients(clinicId: string) {
    return db.query.patient.findMany({
      where: eq(patient.clinicId, clinicId),
    });
  },

  async getDoctors(clinicId: string) {
    return db.query.doctor.findMany({
      where: eq(doctor.clinicId, clinicId),
    });
  },

  // ---------------------------------------------------------------------------
  // FETCH APPOINTMENTS + NORMALIZE NULLABLE FIELDS
  // Fixes: "patient.email is string | null but UI expects string"
  // ---------------------------------------------------------------------------
  async getAppointments(clinicId: string) {
    const rows = await db.query.appointment.findMany({
      where: eq(appointment.clinicId, clinicId),
      with: {
        patient: true,
        doctor: true,
      },
    });

    return rows
      .filter((a) => a.patient && a.doctor) // <<--- 🔥 THE FIX
      .map((a) => ({
        ...a,
        patient: {
          ...a.patient,
          email: a.patient.email ?? '',
          phone: a.patient.phone ?? '',
          firstName: a.patient.firstName ?? '',
          lastName: a.patient.lastName ?? '',
        },
        doctor: {
          ...a.doctor,
          name: a.doctor.name ?? '',
          specialty: a.doctor.specialty ?? '',
        },
      }));
  },

  async getAllForClinic(clinicId: string) {
    return Promise.all([
      appointmentQueries.getPatients(clinicId),
      appointmentQueries.getDoctors(clinicId),
      appointmentQueries.getAppointments(clinicId), // now normalized
    ]);
  },
};
