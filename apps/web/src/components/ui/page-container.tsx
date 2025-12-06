import { AppBreadcrumb } from '@/app/(private)/_components/app-breadcrumb';
import { cn } from '@/lib/utils';
import { ModeToggle } from '../mode-toggle';

export const PageContainer = ({ children }: { children: React.ReactNode }) => (
  <div className="space-y-6 p-6">
    <div className="flex items-center justify-between">
      <AppBreadcrumb />
      <ModeToggle />
    </div>
    {children}
  </div>
);

export const PageHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="flex w-full items-center justify-between">{children}</div>
);

export const PageHeaderContent = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full space-y-1">{children}</div>
);

export const PageTitle = ({ children }: { children: React.ReactNode }) => (
  <h1 className="font-bold text-2xl">{children}</h1>
);

export const PageDescription = ({ children }: { children: React.ReactNode }) => (
  <div className="text-muted-foreground text-sm">{children}</div>
);

export const PageActions = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-2">{children}</div>
);

export const PageContent = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => <div className={cn('px-4 md:px-8', className)}>{children}</div>;
