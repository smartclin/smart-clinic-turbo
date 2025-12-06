import 'server-only';

import { makeQueryClient } from '@/lib/trpc/query-client';
import { createCallerFactory } from '@smart-clinic/api';
import { createContext } from '@smart-clinic/api/context';
import { type AppRouter, appRouter } from '@smart-clinic/api/routers/index';
import { createHydrationHelpers } from '@trpc/react-query/rsc';
import { headers } from 'next/headers';
import { cache } from 'react';

export const getQueryClient = cache(makeQueryClient);

export const caller = createCallerFactory(appRouter)(async () => {
  const currentHeaders = await headers();
  const reqHeaders = new Headers(currentHeaders);
  reqHeaders.set('x-trpc-source', 'rsc');

  return createContext({
    headers: reqHeaders,
  });
});

// hydration
export const { trpc: api, HydrateClient } = createHydrationHelpers<AppRouter>(
  caller,
  getQueryClient,
);
