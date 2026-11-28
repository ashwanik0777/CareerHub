import { BRANDING } from '@platform/utils';
import { ResetPasswordForm } from './reset-password-form';

export const metadata = {
  title: `Reset password | ${BRANDING.name}`,
  // The URL carries a one-time token: keep it out of search engines and
  // out of the Referer header sent to any other site.
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === 'string' ? token : ''} />;
}
