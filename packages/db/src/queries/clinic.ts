import { eq } from 'drizzle-orm';

import db from '..';
import { usersToClinic } from '../schema';

export const findUserClinic = (userId: string) =>
  db.query.usersToClinic.findFirst({
    where: eq(usersToClinic.userId, userId),
    with: {
      clinic: {
        columns: {
          id: true,
          name: true,
        },
      },
    },
  });

export const findDefaultClinic = () =>
  db.query.clinic.findFirst({
    columns: { id: true },
  });
