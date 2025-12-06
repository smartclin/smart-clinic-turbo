import { auth } from '@smart-clinic/auth';
import db from '@smart-clinic/db';

interface ContextArgs {
  headers?: Headers;
}

export async function createContext({ headers }: ContextArgs = {}) {
  const session = await auth.api.getSession({
    headers: headers ?? new Headers(),
  });

  return {
    session,
    db,
    user: session?.user || null,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
