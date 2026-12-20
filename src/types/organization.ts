import type { AnalyticsTotals } from './analytics';

/** Rôles d'une organisation, du plus étendu au plus restreint. */
export type OrganizationRole =
  'ORGANIZATION_OWNER' | 'ORGANIZATION_ADMIN' | 'MANAGER' | 'MEMBER' | 'VIEWER';

/** SUSPENDED (par KayConnect) et ARCHIVED : lecture seule pour les membres. */
export type OrganizationStatus = 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';

export type Permission =
  | 'ORGANIZATION_READ'
  | 'ORGANIZATION_UPDATE'
  | 'MEMBER_READ'
  | 'MEMBER_MANAGE'
  | 'MEMBER_MANAGE_OWNERS'
  | 'ORGANIZATION_PROFILES_READ'
  | 'INVITATION_MANAGE'
  | 'ORGANIZATION_CARDS_MANAGE'
  | 'BRANDING_MANAGE'
  | 'TEAM_MANAGE'
  | 'CONTACTS_COLLECT'
  | 'CONTACTS_MANAGE'
  | 'ANALYTICS_READ'
  | 'BILLING_MANAGE';

export type OrganizationSummary = {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | undefined;
  status: OrganizationStatus;
  myRole: OrganizationRole;
};

export type Organization = OrganizationSummary & {
  legalName?: string | undefined;
  /** Numéro d'immatriculation (RCCM). */
  registrationNumber?: string | undefined;
  /** Identifiant fiscal (NINEA). */
  taxId?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  website?: string | undefined;
  addressLine?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  brandColor?: string | undefined;
  settings?: { defaultLocale?: string | undefined; timezone?: string | undefined } | undefined;
  createdAt: string;
  updatedAt: string;
};

/** Informations modifiables (remplacement complet ; le slug n'est fixé qu'à la création). */
export type OrganizationInput = {
  name: string;
  legalName?: string | undefined;
  registrationNumber?: string | undefined;
  taxId?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  website?: string | undefined;
  addressLine?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  brandColor?: string | undefined;
};

export type UnitType = 'DEPARTMENT' | 'TEAM';

/** Département, ou équipe (rattachée ou non à un département). */
export type Unit = {
  id: string;
  type: UnitType;
  name: string;
  description?: string | undefined;
  parentId?: string | undefined;
};

export type UnitInput = {
  type?: UnitType | undefined;
  name: string;
  description?: string | undefined;
  parentId?: string | undefined;
};

export type Member = {
  membershipId: string;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: OrganizationRole;
  joinedAt: string;
  department?: Unit | undefined;
  teams: Unit[];
};

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'REVOKED' | 'EXPIRED';

export type Invitation = {
  id: string;
  organizationId: string;
  organizationName: string;
  email: string;
  role: OrganizationRole;
  status: InvitationStatus;
  expiresAt: string;
  invitedBy?: string | undefined;
  createdAt: string;
  respondedAt?: string | undefined;
};

/** Statistiques de l'organisation : totaux, par carte et par collaborateur (titulaire actuel). */
export type OrganizationAnalytics = {
  organizationId: string;
  from: string;
  to: string;
  totals: AnalyticsTotals;
  cards: {
    cardId: string;
    publicId: string;
    label: string;
    holderUserId?: string | undefined;
    totals: AnalyticsTotals;
  }[];
  collaborators: {
    userId: string;
    firstName: string;
    lastName: string;
    cards: number;
    totals: AnalyticsTotals;
  }[];
};
