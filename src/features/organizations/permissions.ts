import type { BadgeTone } from '@/components/ui/Badge';
import type { OrganizationRole, Permission } from '@/types/organization';

const all: Permission[] = [
  'ORGANIZATION_READ',
  'ORGANIZATION_UPDATE',
  'MEMBER_READ',
  'MEMBER_MANAGE',
  'MEMBER_MANAGE_OWNERS',
  'ORGANIZATION_PROFILES_READ',
  'INVITATION_MANAGE',
  'ORGANIZATION_CARDS_MANAGE',
  'BRANDING_MANAGE',
  'TEAM_MANAGE',
  'CONTACTS_COLLECT',
  'CONTACTS_MANAGE',
  'ANALYTICS_READ',
  'BILLING_MANAGE',
];

/**
 * Copie de la matrice rôle → permissions du backend (RolePermissions) : elle sert à n'afficher que
 * les actions permises. Le backend reste seul juge (403 sinon).
 */
const matrix: Record<OrganizationRole, ReadonlySet<Permission>> = {
  ORGANIZATION_OWNER: new Set(all),
  ORGANIZATION_ADMIN: new Set(
    all.filter(
      (permission) => permission !== 'MEMBER_MANAGE_OWNERS' && permission !== 'BILLING_MANAGE',
    ),
  ),
  MANAGER: new Set([
    'ORGANIZATION_READ',
    'MEMBER_READ',
    'TEAM_MANAGE',
    'CONTACTS_COLLECT',
    'CONTACTS_MANAGE',
    'ANALYTICS_READ',
  ]),
  MEMBER: new Set(['ORGANIZATION_READ', 'MEMBER_READ', 'CONTACTS_COLLECT']),
  VIEWER: new Set(['ORGANIZATION_READ']),
};

export const can = (role: OrganizationRole | undefined, permission: Permission) =>
  role !== undefined && matrix[role].has(permission);

export const roleMeta: Record<
  OrganizationRole,
  { label: string; description: string; tone: BadgeTone }
> = {
  ORGANIZATION_OWNER: {
    label: 'Propriétaire',
    description: 'Tous les droits, dont l’abonnement et les autres propriétaires.',
    tone: 'brand',
  },
  ORGANIZATION_ADMIN: {
    label: 'Administrateur',
    description: 'Membres, invitations, cartes, design, services, contacts et statistiques.',
    tone: 'brand',
  },
  MANAGER: {
    label: 'Responsable',
    description: 'Services, contacts de l’entreprise et statistiques.',
    tone: 'neutral',
  },
  MEMBER: {
    label: 'Collaborateur',
    description: 'Sa carte et les contacts qu’il enregistre.',
    tone: 'neutral',
  },
  VIEWER: { label: 'Observateur', description: 'Consultation de l’organisation.', tone: 'muted' },
};

/** Rôles qu'un utilisateur peut attribuer : seul un propriétaire attribue le rôle de propriétaire. */
export const assignableRoles = (myRole: OrganizationRole | undefined): OrganizationRole[] =>
  (Object.keys(roleMeta) as OrganizationRole[]).filter(
    (role) => role !== 'ORGANIZATION_OWNER' || can(myRole, 'MEMBER_MANAGE_OWNERS'),
  );
