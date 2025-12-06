import { eq } from 'drizzle-orm';

import db from '..';
import * as schema from '../schema';
import { usersToClinic } from '../schema';

export const findUserById = (userId: string) =>
  db.query.user.findFirst({
    where: eq(schema.user.id, userId),
  });

export const findUserRoleAndAdmin = (userId: string) =>
  db.query.user.findFirst({
    where: eq(usersToClinic.userId, userId),
    columns: {
      role: true,
      isAdminUser: true,
    },
  });

export const ensureUserHasClinic = async (userId: string) => {
  const existing = await db.query.usersToClinic.findFirst({
    where: eq(usersToClinic.userId, userId),
    columns: { userId: true },
  });
  return !!existing;
};
