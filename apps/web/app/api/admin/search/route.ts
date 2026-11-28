import { NextResponse } from 'next/server';
import { prisma } from '@platform/db';
import { requireAdminApi } from '@/lib/admin';

export const dynamic = 'force-dynamic';

/** Quick user lookup for the ⌘K command palette (name or email, top 8). */
export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;

  const q = (new URL(request.url).searchParams.get('q') ?? '').trim().slice(0, 100);
  if (q.length < 2) return NextResponse.json({ users: [] });

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { email: { contains: q, mode: 'insensitive' } },
        { name: { contains: q, mode: 'insensitive' } },
      ],
    },
    orderBy: [{ lastLoginAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
    take: 8,
    select: { id: true, name: true, email: true, role: true, suspendedAt: true },
  });

  return NextResponse.json(
    { users: users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, suspended: !!u.suspendedAt })) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
