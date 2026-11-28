import { assignableRoles, requireAdminPage } from '@/lib/admin';
import { CreateUserForm } from '@/components/admin/create-user-form';
import { Card, PageHeader } from '@/components/admin/ui';

export default async function NewUserPage() {
  const actor = await requireAdminPage();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Add user" />
      <Card>
        <CreateUserForm roles={assignableRoles(actor)} />
      </Card>
    </div>
  );
}
