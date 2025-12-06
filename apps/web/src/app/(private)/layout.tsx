import { auth } from '@smart-clinic/auth';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

import { AppSidebar } from './_components/app-sidebar';

export default async function Layout({ children }: { children: ReactNode }) {
  // Retrieve headers once (no need to await)
  const headerList = await headers();

  // Fetch the current session securely on the server
  const session = await auth.api.getSession({ headers: headerList });

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex min-h-screen w-full flex-col bg-background">
        <header className="flex items-center justify-between border-b px-4 py-2">
          <SidebarTrigger />

          {session?.user ? (
            <div className="text-muted-foreground text-sm">
              Signed in as{' '}
              <span className="font-medium text-foreground">{session.user.name}</span>
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">Not signed in</div>
          )}
        </header>

        <section className="flex-1 p-4">{children}</section>
      </main>
    </SidebarProvider>
  );
}
