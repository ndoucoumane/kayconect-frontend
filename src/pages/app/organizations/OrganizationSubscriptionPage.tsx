import { SubscriptionPage } from '@/pages/app/subscription/SubscriptionPage';
import { useOrganization } from '@/features/organizations/organization-context';

/** Abonnement de l'organisation (propriétaires) : offre Business par collaborateur, sur devis. */
export function OrganizationSubscriptionPage() {
  const { organization } = useOrganization();
  return <SubscriptionPage organizationId={organization.id} />;
}
