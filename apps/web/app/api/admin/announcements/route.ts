import { NextResponse } from 'next/server';
import { prisma } from '@platform/db';
import { adminAnnouncementSchema } from '@platform/validation';
import { adminAudit, requireAdminApi } from '@/lib/admin';

/** Rows per INSERT, so a large audience never builds one giant statement. */
const BATCH = 1000;

/** Sends an in-app notification to every active user, or to one role. */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if ('response' in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = adminAnnouncementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  const { title, message, audience } = parsed.data;

  try {
    const recipients = await prisma.user.findMany({
      where: { suspendedAt: null, ...(audience === 'ALL' ? {} : { role: audience }) },
      select: { id: true },
    });
    if (recipients.length === 0) {
      return NextResponse.json({ error: 'No active users match that audience.' }, { status: 400 });
    }

    for (let i = 0; i < recipients.length; i += BATCH) {
      await prisma.notification.createMany({
        data: recipients.slice(i, i + BATCH).map((r) => ({ userId: r.id, title, message, type: 'ANNOUNCEMENT' })),
      });
    }

    await adminAudit(request, auth.actor, 'ADMIN_ANNOUNCEMENT_SENT', null, {
      title,
      message: message.slice(0, 280),
      audience,
      recipients: recipients.length,
    });

    return NextResponse.json({
      success: true,
      message: `Announcement sent to ${recipients.length.toLocaleString()} user${recipients.length === 1 ? '' : 's'}.`,
    });
  } catch (error) {
    console.error('Admin announcement error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
