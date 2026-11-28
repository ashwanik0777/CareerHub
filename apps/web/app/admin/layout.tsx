import * as React from 'react';
import type { Metadata } from 'next';
import { prisma } from '@platform/db';
import { BRANDING } from '@platform/utils';
import { requireAdminPage } from '@/lib/admin';
import { ThemeToggle } from '@/components/theme-toggle';
import { Breadcrumbs, MobileNav, SearchButton, SidebarContent } from '@/components/admin/admin-shell';
import { CommandPalette } from '@/components/admin/command-palette';
import { Toaster } from '@/components/admin/toaster';

export const metadata: Metadata = {
  title: `Admin | ${BRANDING.name}`,
  robots: { index: false, follow: false },
};

// Every admin page reads live data and depends on the signed-in role.
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireAdminPage();
  const users = await prisma.user.count();
  const shellActor = { id: actor.id, name: actor.name, email: actor.email, role: actor.role };
  const counts = { users };

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-50 lg:h-screen lg:overflow-hidden">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 px-3 py-2 lg:block">
        <SidebarContent actor={shellActor} counts={counts} />
      </aside>

      <div className="lg:h-screen lg:py-2 lg:pl-60 lg:pr-2">
        <div className="flex min-h-screen flex-col bg-white dark:bg-[#0f0f11] lg:h-full lg:min-h-0 lg:overflow-y-auto lg:rounded-xl lg:border lg:border-zinc-200/80 lg:shadow-sm dark:lg:border-zinc-800/80">
          <header className="sticky top-0 z-20 flex h-14 flex-none items-center gap-3 border-b border-zinc-100 bg-white/85 px-4 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#0f0f11]/85 sm:px-6">
            <MobileNav actor={shellActor} counts={counts} />
            <Breadcrumbs />
            <div className="ml-auto flex items-center gap-1">
              <SearchButton />
              <ThemeToggle />
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>

      <CommandPalette />
      <Toaster />
    </div>
  );
}
