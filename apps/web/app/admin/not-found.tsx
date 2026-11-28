import Link from 'next/link';
import { ArrowLeft, SearchX } from 'lucide-react';
import { btn } from '@/components/admin/ui';

/** Shown for unknown admin URLs and for users that no longer exist. */
export default function AdminNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
        <SearchX className="h-6 w-6" />
      </span>
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">Not found</h1>
      <Link href="/admin/users" className={btn.secondary}>
        <ArrowLeft className="h-4 w-4" /> Back to users
      </Link>
    </div>
  );
}
