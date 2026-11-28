import type { ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, Database, Globe, KeyRound, Mail, Server, Settings2 } from 'lucide-react';
import { prisma } from '@platform/db';
import { requireAdminPage } from '@/lib/admin';
import { isMailConfigured } from '@/lib/mailer';
import { AiHealthTile, CleanupButton } from '@/components/admin/system-widgets';
import { StatusTile, type TileState } from '@/components/admin/status-tile';
import { Card, DetailList, PageHeader } from '@/components/admin/ui';
import { cx } from '@/lib/cx';

function formatUptime(seconds: number) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
}

export default async function SystemPage() {
  await requireAdminPage();
  const isProd = process.env.NODE_ENV === 'production';

  const t0 = performance.now();
  let dbOk = true;
  let dbVersion = '';
  try {
    const rows = await prisma.$queryRaw<{ version: string }[]>`SELECT version() AS version`;
    dbVersion = rows[0]?.version.split(' on ')[0]?.replace(/\s*\(.*\)$/, '') ?? '';
  } catch {
    dbOk = false;
  }
  const dbLatency = Math.round(performance.now() - t0);

  const now = new Date();
  const counts = dbOk
    ? await Promise.all([
        prisma.user.count(),
        prisma.profile.count(),
        prisma.resume.count(),
        prisma.session.count(),
        prisma.session.count({ where: { expiresAt: { lt: now } } }),
        prisma.passwordResetToken.count(),
        prisma.apiKey.count(),
        prisma.auditLog.count(),
        prisma.notification.count(),
        prisma.formDatasetEntry.count(),
        prisma.autofillSession.count(),
        prisma.experimentRun.count(),
      ])
    : [];
  const [users, profiles, resumes, sessions, expiredSessions, resetTokens, apiKeys, auditLogs, notifications, dataset, autofill, experiments] = counts;

  const jwtLength = process.env.JWT_SECRET?.length ?? 0;
  const appUrl = process.env.APP_URL?.trim();
  const mail = isMailConfigured();

  const checks: { key: string; icon: ReactNode; title: string; state: TileState; value: string }[] = [
    {
      key: 'db',
      icon: <Database className="h-4 w-4" />,
      title: 'Database',
      state: dbOk ? (dbLatency > 500 ? 'warn' : 'ok') : 'fail',
      value: dbOk ? `${dbLatency} ms · ${dbVersion || 'PostgreSQL'}` : 'Unreachable',
    },
    {
      key: 'jwt',
      icon: <KeyRound className="h-4 w-4" />,
      title: 'Session signing key',
      state: jwtLength >= 32 ? 'ok' : 'fail',
      value: jwtLength >= 32 ? 'Configured' : 'Missing or too short',
    },
    {
      key: 'mail',
      icon: <Mail className="h-4 w-4" />,
      title: 'Outgoing email',
      state: mail ? 'ok' : isProd ? 'fail' : 'warn',
      value: mail ? 'SMTP configured' : isProd ? 'SMTP not set' : 'SMTP not set · links print in terminal',
    },
    {
      key: 'url',
      icon: <Globe className="h-4 w-4" />,
      title: 'Public URL',
      state: appUrl ? 'ok' : isProd ? 'fail' : 'warn',
      value: appUrl ? appUrl : isProd ? 'APP_URL not set' : 'Not set · uses request origin',
    },
    {
      key: 'env',
      icon: <Settings2 className="h-4 w-4" />,
      title: 'Environment',
      state: isProd ? 'ok' : 'idle',
      value: isProd ? 'Production' : `${process.env.NODE_ENV ?? 'development'}`,
    },
  ];
  const problems = checks.filter((c) => c.state === 'fail').length;
  const warnings = checks.filter((c) => c.state === 'warn').length;

  const mem = process.memoryUsage();
  const dataRows: [string, number | undefined][] = [
    ['Users', users],
    ['Profiles', profiles],
    ['Resumes', resumes],
    ['Sessions', sessions],
    ['Expired sessions', expiredSessions],
    ['Reset tokens', resetTokens],
    ['API keys', apiKeys],
    ['Audit log entries', auditLogs],
    ['Notifications', notifications],
    ['Dataset entries', dataset],
    ['Autofill sessions', autofill],
    ['Experiment runs', experiments],
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="System health" actions={<CleanupButton />} />

      <div
        className={cx(
          'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ring-1 ring-inset',
          problems
            ? 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-500/10 dark:text-red-200 dark:ring-red-500/30'
            : warnings
              ? 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30'
              : 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30'
        )}
      >
        {problems || warnings ? <AlertTriangle className="h-4 w-4 flex-none" /> : <CheckCircle2 className="h-4 w-4 flex-none" />}
        {problems
          ? `${problems} problem${problems === 1 ? '' : 's'}${warnings ? ` and ${warnings} warning${warnings === 1 ? '' : 's'}` : ''} need attention`
          : warnings
            ? `${warnings} setting${warnings === 1 ? '' : 's'} to review before going live`
            : 'All systems operational'}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {checks.map((c) => (
          <StatusTile key={c.key} icon={c.icon} title={c.title} state={c.state} value={c.value} />
        ))}
        <AiHealthTile />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Web server" icon={<Server className="h-4 w-4" />}>
          <DetailList
            items={[
              { label: 'Node.js', value: process.version },
              { label: 'Uptime', value: formatUptime(process.uptime()) },
              { label: 'Memory (RSS)', value: `${Math.round(mem.rss / 1048576)} MB` },
              { label: 'Heap used', value: `${Math.round(mem.heapUsed / 1048576)} MB` },
            ]}
          />
        </Card>

        <Card title="Data volumes" icon={<Database className="h-4 w-4" />} className="lg:col-span-2">
          {dbOk ? (
            <dl className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
              {dataRows.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 border-b border-zinc-100 py-2.5 dark:border-zinc-800">
                  <dt className="truncate text-sm text-zinc-500 dark:text-zinc-400">{label}</dt>
                  <dd className="text-sm font-semibold tabular-nums text-zinc-900 dark:text-white">{(value ?? 0).toLocaleString()}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-red-600">Database unavailable.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
