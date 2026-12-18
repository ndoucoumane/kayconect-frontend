import { useOrganization } from '@/features/organizations/organization-context';
import { can } from '@/features/organizations/permissions';
import { ContactsPage } from '@/pages/app/contacts/ContactsPage';

/** Contacts partagés de l'organisation : même liste que les contacts personnels, autre périmètre. */
export function OrganizationContactsPage() {
  const { organization, readOnly } = useOrganization();
  return (
    <ContactsPage
      organization={organization}
      canCollect={can(organization.myRole, 'CONTACTS_COLLECT') && !readOnly}
    />
  );
}
