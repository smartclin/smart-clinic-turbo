import { createAccessControl, type SubArray } from 'better-auth/plugins/access';
import { adminAc, defaultStatements, userAc } from 'better-auth/plugins/admin/access';
import type { auth } from '.';

export type Role = keyof typeof allRoles;

export type Permissions = {
  [k in keyof typeof statement]?: SubArray<(typeof statement)[k]>;
};

export const statement = {
  task: ['create', 'read', 'update', 'delete'],
  patients: ['create', 'read', 'update', 'delete'],
  appointments: ['create', 'read', 'update', 'delete'],
  records: ['create', 'read', 'update', 'delete'],
  prescriptions: ['create', 'read', 'update', 'delete'],
  staff: ['create', 'read', 'update', 'delete'],
  payments: ['create', 'read', 'update', 'delete'],
  ...defaultStatements,
} as const;

export const ac = createAccessControl(statement);

// Your role definitions remain the same
const adminRole = ac.newRole({
  task: ['create', 'read', 'update', 'delete'],
  patients: ['create', 'read', 'update', 'delete'],
  appointments: ['create', 'read', 'update', 'delete'],
  records: ['create', 'read', 'update', 'delete'],
  prescriptions: ['create', 'read', 'update', 'delete'],
  staff: ['create', 'read', 'update', 'delete'],
  payments: ['create', 'read', 'update', 'delete'],
  ...adminAc.statements,
});

const doctorRole = ac.newRole({
  task: ['create', 'read', 'update', 'delete'],
  ...userAc.statements,
  patients: ['read', 'update'], // Can view and update patient demographics
  appointments: ['read', 'update'], // Can view and update appointment details
  records: ['create', 'read', 'update'], // Can create, read, and update medical records
  prescriptions: ['create', 'read', 'update'], // Can create, read, and update prescriptions
  staff: ['read'], // Can view staff information (e.g., for collaboration)
  payments: ['read'], // Can view payment details (e.g., for billing inquiries)
});

// Staff Role (e.g., receptionist, nurse): Focus on administrative tasks and basic patient interaction
const staffRole = ac.newRole({
  task: ['create', 'read', 'update', 'delete'],
  ...userAc.statements,
  patients: ['create', 'read', 'update'], // Can register new patients, view, and update patient info
  appointments: ['create', 'read', 'update'], // Can schedule, view, and update appointments
  records: ['read'], // Can view patient records (e.g., for administrative purposes)
  prescriptions: ['read'], // Can view prescriptions
  staff: ['read'], // Can view other staff information
  payments: ['create', 'read'], // Can record new payments and view payment history
});

// Patient Role: Access to their own data and services
const patientRole = ac.newRole({
  task: ['create', 'read', 'update', 'delete'],
  ...userAc.statements,
  patients: ['read', 'update'], // Can read and update their own profile information
  appointments: ['create', 'read', 'update'], // Can create, read, and update their own appointments
  records: ['read'], // Can read their own medical records
  prescriptions: ['read'], // Can read their own prescriptions
  staff: [], // No access to staff management
  payments: ['create', 'read'], // Can make payments and view their own payment history
});

export const allRoles = {
  admin: adminRole,
  doctor: doctorRole,
  staff: staffRole,
  patient: patientRole,
} as const;

export const rolesData = Object.keys(allRoles) as ['admin', 'staff', 'doctor', 'patient'];

// Use the proper Better Auth session type that includes user
type BetterAuthSession = typeof auth.$Infer.Session | null;
export type UserRoles = 'admin' | 'patient' | 'staff' | 'doctor';
// Role checking utilities
export const checkRole = (
  session: BetterAuthSession,
  roleToCheck: UserRoles,
): boolean => {
  if (!session?.user?.role) {
    return false;
  }

  // Handle multiple roles (comma-separated)
  const userRoles = session.user.role
    .split(',')
    .map((r: string) => r.trim().toLowerCase());
  return userRoles.includes(roleToCheck.toLowerCase());
};
export const getRole = (session?: BetterAuthSession | null): UserRoles => {
  const role = session?.user?.role;
  if (!role) {
    return 'patient';
  }

  const primaryRole = role.toLowerCase().split(',')[0]?.trim() ?? 'patient';

  if (['admin', 'doctor', 'staff', 'patient'].includes(primaryRole)) {
    return primaryRole as UserRoles;
  }

  return 'patient';
};

// Permission checking with Better Auth access control
export const hasPermission = (
  session: BetterAuthSession,
  resource: keyof typeof statement,
  action: string,
): boolean => {
  if (!session?.user?.role) {
    return false;
  }

  const role = getRole(session);
  let rolePermissions: typeof adminRole;

  switch (role) {
    case 'admin':
      rolePermissions = adminRole;
      break;
    case 'doctor':
      rolePermissions = doctorRole;
      break;
    case 'staff':
      rolePermissions = staffRole;
      break;
    case 'patient':
      rolePermissions = patientRole;
      break;
    default:
      return false;
  }

  const resourcePermissions = rolePermissions.statements[resource];
  return resourcePermissions ? resourcePermissions.includes(action as never) : false;
};

// Optimized getter utilities
export const getUser = (session: BetterAuthSession) => session?.user ?? null;
export const getUserId = (session: BetterAuthSession) => session?.user?.id ?? null;
export const getUserEmail = (session: BetterAuthSession) => session?.user?.email ?? null;
export const getUserName = (session: BetterAuthSession) => session?.user?.name ?? null;
export const getUserRole = (session: BetterAuthSession) => session?.user?.role ?? null;

// Memoized role checker
export const createRoleChecker = (session: BetterAuthSession) => {
  const userRole = getRole(session);

  return {
    role: userRole,
    isAdmin: userRole === 'admin',
    isDoctor: userRole === 'doctor',
    isStaff: userRole === 'staff',
    isPatient: userRole === 'patient',

    // Permission checkers
    canManagePatients: hasPermission(session, 'patients', 'update'),
    canCreateAppointments: hasPermission(session, 'appointments', 'create'),
    canViewRecords: hasPermission(session, 'records', 'read'),
    canManageStaff: hasPermission(session, 'staff', 'update'),

    hasPermission: (resource: keyof typeof statement, action: string) =>
      hasPermission(session, resource, action),
  };
};

// Dashboard access control
export const canAccessDashboard = (session: BetterAuthSession): boolean => {
  const role = getRole(session);
  return ['admin', 'doctor', 'staff'].includes(role);
};
