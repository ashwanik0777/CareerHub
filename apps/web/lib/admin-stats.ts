import { prisma } from '@platform/db';

/** Calendar used for "per day" admin charts. The product's users are in India. */
export const ADMIN_TIME_ZONE = 'Asia/Kolkata';

const isoDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: ADMIN_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** The last `days` calendar days (oldest first) as YYYY-MM-DD in ADMIN_TIME_ZONE. */
export function lastDays(days: number): string[] {
  const out: string[] = [];
  const now = Date.now();
  for (let i = days - 1; i >= 0; i--) out.push(isoDay.format(new Date(now - i * 86_400_000)));
  return out;
}

function fill(days: string[], rows: { day: Date; count: bigint }[]) {
  const map = new Map(rows.map((r) => [r.day.toISOString().slice(0, 10), Number(r.count)]));
  return days.map((date) => ({ date, value: map.get(date) ?? 0 }));
}

/**
 * Daily counts computed in Postgres (one GROUP BY over an indexed range)
 * instead of loading rows into Node. Timestamps are stored as UTC.
 */
export async function dailySignups(days = 30) {
  const range = lastDays(days);
  const since = new Date(Date.now() - (days + 1) * 86_400_000);
  const rows = await prisma.$queryRaw<{ day: Date; count: bigint }[]>`
    SELECT ((u."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${ADMIN_TIME_ZONE})::date AS day,
           COUNT(*)::bigint AS count
    FROM "User" u
    WHERE u."createdAt" >= ${since}
    GROUP BY 1`;
  return fill(range, rows);
}

export async function dailySignIns(days = 30) {
  const range = lastDays(days);
  const since = new Date(Date.now() - (days + 1) * 86_400_000);
  const rows = await prisma.$queryRaw<{ day: Date; count: bigint }[]>`
    SELECT ((a."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${ADMIN_TIME_ZONE})::date AS day,
           COUNT(*)::bigint AS count
    FROM "AuditLog" a
    WHERE a."action" = 'USER_LOGGED_IN' AND a."createdAt" >= ${since}
    GROUP BY 1`;
  return fill(range, rows);
}
