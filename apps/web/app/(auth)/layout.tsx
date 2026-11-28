import * as React from 'react';
import { Check, FileText } from 'lucide-react';
import { BRANDING } from '@platform/utils';
import { BrandLink } from '@/components/brand';
import { ThemeToggle } from '@/components/theme-toggle';

const JOB_BOARDS = ['Greenhouse', 'Lever', 'Workday', 'LinkedIn', 'Indeed', 'Naukri', 'Internshala'];

const PREVIEW_FIELDS = [
  { label: 'Full name', value: 'Jane Doe' },
  { label: 'Email', value: 'jane.doe@example.com' },
  { label: 'Experience', value: '4 years · Frontend engineer' },
  { label: 'Resume', value: 'Jane_Doe_Frontend.pdf', file: true },
];

/** Illustration of the product: a job application filled from the master profile. */
function ProductPreview() {
  return (
    <div aria-hidden className="relative w-full max-w-md">
      <div className="absolute -inset-px rounded-2xl bg-white/[0.04]" />
      <div className="relative rounded-2xl bg-zinc-900 p-5 shadow-2xl shadow-black/50 ring-1 ring-white/10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
              <FileText className="h-4 w-4 text-zinc-300" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Frontend Engineer</p>
              <p className="text-xs text-zinc-500">Job application</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400 ring-1 ring-inset ring-emerald-400/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Autofilled
          </span>
        </div>

        <div className="mt-5 space-y-2.5">
          {PREVIEW_FIELDS.map((f) => (
            <div key={f.label} className="flex items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-2.5 ring-1 ring-white/[0.06]">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">{f.label}</p>
                <p className="truncate text-sm text-zinc-100">{f.value}</p>
              </div>
              <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400">12 of 12 fields</span>
            <span className="font-medium text-zinc-200">100%</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10">
            <div className="h-1.5 w-full rounded-full bg-indigo-500" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-white dark:bg-zinc-950 lg:grid-cols-2">
      {/* Brand panel (desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.06] bg-zinc-950 p-10 text-white lg:flex xl:p-14">
        <BrandLink href="/" inverted />

        <div className="mx-auto flex w-full max-w-md flex-col gap-10">
          <h1 className="text-[2.5rem] font-semibold leading-[1.1] tracking-tight">
            Apply to every job with <span className="text-indigo-400">one profile.</span>
          </h1>
          <ProductPreview />
        </div>

        <div className="mx-auto w-full max-w-md">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-500">Works on</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-zinc-400">
            {JOB_BOARDS.map((board) => (
              <span key={board}>{board}</span>
            ))}
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex min-h-screen flex-col px-5 py-5 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <span className="lg:hidden">
            <BrandLink href="/" />
          </span>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[380px] animate-slide-up motion-reduce:animate-none">{children}</div>
        </div>
        <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">
          © {new Date().getFullYear()} {BRANDING.name}
        </p>
      </main>
    </div>
  );
}
