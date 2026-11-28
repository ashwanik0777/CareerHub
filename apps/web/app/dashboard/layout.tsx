import * as React from 'react';
import { redirect } from 'next/navigation';
import { getSession, getCurrentUser } from '@/lib/auth-server';
import { isAdminRole } from '@/lib/auth';
import { BrandLink } from '@/components/brand';
import { ThemeToggle } from '@/components/theme-toggle';
import { DashboardNav, DashboardTabBar } from '@/components/dashboard-nav';
import { AccountMenu } from '@/components/admin/admin-shell';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');

  const user = await getCurrentUser();
  if (!user) redirect('/login');
  // Staff accounts have their own console; the user dashboard is for job seekers.
  if (isAdminRole(user.role)) redirect('/admin');

  const actor = { id: user.id, name: user.name, email: user.email, role: user.role };

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-50 lg:h-screen lg:overflow-hidden">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 px-3 py-2 lg:block">
        <div className="flex h-full flex-col">
          <div className="flex h-14 items-center px-2.5">
            <BrandLink href="/dashboard" />
          </div>
          <div className="mt-3 flex-1 overflow-y-auto px-0.5">
            <DashboardNav />
          </div>
          <div className="border-t border-zinc-200/80 pt-2 dark:border-zinc-800">
            <AccountMenu actor={actor} accountHref="/dashboard/settings" secondLine="email" />
          </div>
        </div>
      </aside>

      <div className="lg:h-screen lg:py-2 lg:pl-60 lg:pr-2">
        <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-[#0f0f11] lg:h-full lg:min-h-0 lg:overflow-y-auto lg:rounded-xl lg:border lg:border-zinc-200/80 lg:shadow-sm dark:lg:border-zinc-800/80">
          <header className="sticky top-0 z-20 flex h-14 flex-none items-center justify-between border-b border-zinc-200/70 bg-white/85 px-4 backdrop-blur-xl dark:border-zinc-800 dark:bg-[#0f0f11]/85 lg:hidden">
            <BrandLink href="/dashboard" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <AccountMenu actor={actor} accountHref="/dashboard/settings" secondLine="email" compact />
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
      <DashboardTabBar />
    </div>
  );
}
