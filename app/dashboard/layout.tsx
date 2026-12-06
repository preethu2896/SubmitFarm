import { authConfiguration } from '@/lib/auth/config';
import { AccountNotice } from '@/components/auth/account-notice';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export default async function DashboardLayout({ children }: { children: React.ReactNode }): Promise<React.JSX.Element> {
  const state = authConfiguration();
  if (state === 'invalid') return <div className="wrap page-section"><AccountNotice /></div>;
  // Each resource page calls accountForPage with its exact return path. A generic
  // layout redirect would discard /dashboard/profile or /dashboard/inbox.
  return <>{children}</>;
}
