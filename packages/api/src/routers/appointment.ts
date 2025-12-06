// src/server/api/routers/appointment.ts
import { appointmentQueries } from '@smart-clinic/db/queries/index';
import { addAppointmentSchema } from '@smart-clinic/shared/schema';
import { generateTimeSlots } from '@smart-clinic/shared/utils/time';
import { TRPCError } from '@trpc/server';
import {
  format,
  isBefore,
  isSameDay,
  parseISO,
  setHours,
  setMinutes,
  setSeconds,
} from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createTRPCRouter, privateProcedure } from '../index';

// ----------------------------------------------------------
// 🧩 Internal Helper
// ----------------------------------------------------------
async function getDoctorAvailableTimes(doctorId: string, dateStr: string) {
  const doctor = await appointmentQueries.findDoctorById(doctorId);
  if (!doctor) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Doctor not found' });
  }

  const date = parseISO(dateStr);
  const dayOfWeek = date.getDay();

  const doctorIsAvailable =
    dayOfWeek >= doctor.availableFromWeekDay && dayOfWeek <= doctor.availableToWeekDay;

  if (!doctorIsAvailable) {
    return [];
  }

  const appointments = await appointmentQueries.findAppointmentsByDoctor(doctorId);
  const appointmentsOnDate = appointments
    .filter((a) => isSameDay(parseISO(a.date.toISOString()), date))
    .map((a) => format(toZonedTime(a.date, 'Africa/Cairo'), 'HH:mm:ss'));

  const slots = generateTimeSlots();

  const doctorFrom = setSeconds(
    setMinutes(
      setHours(date, Number(doctor.availableFromTime.split(':')[0])),
      Number(doctor.availableFromTime.split(':')[1]),
    ),
    0,
  );

  const doctorTo = setSeconds(
    setMinutes(
      setHours(date, Number(doctor.availableToTime.split(':')[0])),
      Number(doctor.availableToTime.split(':')[1]),
    ),
    0,
  );

  const now = toZonedTime(new Date(), 'Africa/Cairo');
  const todayStr = format(now, 'yyyy-MM-dd');

  return slots
    .map((time) => {
      const [hStr, mStr] = time.split(':');
      const h = hStr ? Number(hStr) : 0;
      const m = mStr ? Number(mStr) : 0;

      const slotTime = setSeconds(setMinutes(setHours(date, h), m), 0);

      let available =
        slotTime >= doctorFrom &&
        slotTime <= doctorTo &&
        !appointmentsOnDate.includes(format(slotTime, 'HH:mm:ss'));

      if (format(date, 'yyyy-MM-dd') === todayStr && isBefore(slotTime, now)) {
        available = false;
      }

      return { value: time, label: time.slice(0, 5), available };
    })

    .filter(Boolean);
}

// ----------------------------------------------------------
// 🏥 Appointment Router
// ----------------------------------------------------------
export const appointmentRouter = createTRPCRouter({
  getAvailableTimes: privateProcedure
    .input(
      z.object({
        doctorId: z.string().uuid(),
        date: z.string(),
      }),
    )
    .query(async ({ input }) => {
      try {
        return await getDoctorAvailableTimes(input.doctorId, input.date);
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch available times',
        });
      }
    }),

  create: privateProcedure
    .input(addAppointmentSchema)
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user?.clinic?.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'User must be assigned to a clinic before creating an appointment.',
        });
      }

      const times = await getDoctorAvailableTimes(
        input.doctorId,
        input.date.toISOString(),
      );
      const slot = times.find((t) => t.value === input.time && t.available);

      if (!slot) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Selected time is not available',
        });
      }

      const [newAppointment] = await appointmentQueries.createAppointment({
        patientId: input.patientId,
        doctorId: input.doctorId,
        clinicId: ctx.user.clinic.id,
        date: input.date,
        appointmentPrice: input.appointmentPrice,
      });

      revalidatePath('/appointments');
      revalidatePath('/dashboard');

      return { success: true, appointment: newAppointment };
    }),

  delete: privateProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      const appointment = await appointmentQueries.findAppointmentById(input.id);

      if (!appointment) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Appointment not found',
        });
      }

      if (appointment.clinicId !== ctx.user?.clinic?.id) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Unauthorized to delete this appointment',
        });
      }

      await appointmentQueries.deleteAppointmentById(input.id);
      revalidatePath('/appointments');

      return { success: true, message: 'Appointment deleted successfully' };
    }),
  getAllForClinic: privateProcedure
    .input(
      z
        .object({
          clinicId: z.string().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const clinicId = input?.clinicId ?? ctx.user?.clinic?.id;
      if (!clinicId) {
        throw new Error('Clinic not found');
      }

      // Fetch patients, doctors, and appointments concurrently
      const [patients, doctors, appointments] =
        await appointmentQueries.getAllForClinic(clinicId);

      return {
        patients,
        doctors,
        appointments,
      };
    }),
});
