import { db } from '@smart-clinic/db';
import { clinicQueries, userQueries } from '@smart-clinic/db/queries/index';
import { account, session, user, verification } from '@smart-clinic/db/schema/index';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { admin, customSession } from 'better-auth/plugins';
import { v4 as uuidv4 } from 'uuid';
import { ac, allRoles } from './roles';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user,
      session,
      account,
      verification,
    },
  }),

  // Fix 1: Use nullish coalescing operator (??) instead of logical or (||)
  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  secret: process.env.BETTER_AUTH_SECRET,

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,

    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // Cache duration in seconds
    },
  },
  account: {
    encryptOAuthTokens: true,
  },
  rateLimit: {
    enabled: true,
    window: Number.parseInt(process.env.RATELIMIT_WINDOW ?? '60', 10),
    max: Number.parseInt(process.env.RATELIMIT_MAX ?? '100', 10),
    storage: 'memory',
    customRules: {
      '/sign-in/email': {
        window: 10,
        max: 3,
      },
      '/get-session': false,
    },
  },

  user: {
    additionalFields: {
      password: { type: 'string', required: true },
      role: { type: 'string', required: false },
      isAdminUser: { type: 'boolean', required: false },
      clinicId: {
        type: 'string',
        required: false,
        input: false, // Don't allow users to set this during signup
      },
      clinicName: {
        type: 'string',
        required: false,
        input: false,
      },
    },
  },
  deleteUser: { enabled: true },
  changeEmail: {
    enabled: true,
  },
  advanced: {
    database: {
      generateId: () => uuidv4(),
      defaultFindManyLimit: 100,
    },
    useSecureCookies: process.env.NODE_ENV === 'production',
    cookiePrefix: 'auth',
  },

  logger: {
    level: process.env.NODE_ENV === 'production' ? 'error' : 'info',
    disabled: false,
  },
  trustedOrigins: [
    'http://localhost:3000', // keep old port for consistency
    'http://localhost:3001', // add your current dev port
  ],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  plugins: [
    admin({
      ac,
      roles: {
        admin: allRoles.admin,
        doctor: allRoles.doctor,
        staff: allRoles.staff,
        patient: allRoles.patient,
      },
    }),
    customSession(async ({ user, session }) => {
      const [userData, userClinic] = await Promise.all([
        userQueries.findUserRoleAndAdmin(user.id),
        clinicQueries.findUserClinic(user.id),
      ]);

      return {
        user: {
          ...user,
          role: userData?.role,
          isAdminUser: userData?.isAdminUser ?? false,
          clinic: userClinic?.clinic
            ? { id: userClinic.clinic.id, name: userClinic.clinic.name }
            : undefined,
        },
        session,
      };
    }),
    nextCookies(),
  ],
});
