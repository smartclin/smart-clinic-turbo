import type { doctor as doctorsTable } from '@smart-clinic/db/schema/index';
import { setDay, setHours, setMinutes, setSeconds } from 'date-fns';

export const getAvailability = (doctor: typeof doctorsTable.$inferSelect) => {
  const now = new Date();

  const [fromH, fromM, fromS = '0'] = doctor.availableFromTime.split(':');
  const [toH, toM, toS = '0'] = doctor.availableToTime.split(':');

  // Build "from" datetime
  let from = setDay(now, doctor.availableFromWeekDay);
  from = setHours(from, Number(fromH));
  from = setMinutes(from, Number(fromM));
  from = setSeconds(from, Number(fromS));

  // Build "to" datetime
  let to = setDay(now, doctor.availableToWeekDay);
  to = setHours(to, Number(toH));
  to = setMinutes(to, Number(toM));
  to = setSeconds(to, Number(toS));

  return { from, to };
};
