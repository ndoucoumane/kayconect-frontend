import { useOutletContext } from 'react-router';
import type { Organization } from '@/types/organization';

/** Organisation courante, transmise aux onglets par le gabarit de l'organisation. */
export type OrganizationContext = { organization: Organization; readOnly: boolean };

export const useOrganization = () => useOutletContext<OrganizationContext>();
