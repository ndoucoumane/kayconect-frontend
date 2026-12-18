import type { DateRange } from '@/types/analytics';
import type { Card } from '@/types/card';
import type { Page } from '@/types/common';
import type { CardDesign, CardDesignInput } from '@/types/design';
import type {
  Invitation,
  Member,
  Organization,
  OrganizationAnalytics,
  OrganizationInput,
  OrganizationRole,
  OrganizationSummary,
  Unit,
  UnitInput,
} from '@/types/organization';
import type { Profile, ProfileDetails, ProfileSummary } from '@/types/profile';

/** Organisations du compte connecté : membres, invitations, services, cartes, design, statistiques. */
export type OrganizationsService = {
  list(): Promise<Page<OrganizationSummary>>;
  get(orgId: string): Promise<Organization>;
  /** Le créateur en devient propriétaire ; le slug est généré à partir du nom. */
  create(input: OrganizationInput): Promise<Organization>;
  update(orgId: string, input: OrganizationInput): Promise<Organization>;
  uploadLogo(orgId: string, file: File): Promise<Organization>;
  deleteLogo(orgId: string): Promise<void>;

  members(orgId: string): Promise<Page<Member>>;
  changeRole(orgId: string, membershipId: string, role: OrganizationRole): Promise<Member>;
  assignUnits(
    orgId: string,
    membershipId: string,
    units: { departmentId?: string | undefined; teamIds: string[] },
  ): Promise<Unit[]>;
  removeMember(orgId: string, membershipId: string): Promise<void>;
  /** Impossible pour le dernier propriétaire. */
  leave(orgId: string): Promise<void>;

  invitations(orgId: string): Promise<Page<Invitation>>;
  /** Lien valable 7 jours, envoyé par email. */
  invite(orgId: string, invitation: { email: string; role: OrganizationRole }): Promise<Invitation>;
  resendInvitation(orgId: string, invitationId: string): Promise<Invitation>;
  revokeInvitation(orgId: string, invitationId: string): Promise<Invitation>;

  myInvitations(): Promise<Invitation[]>;
  /** Lien reçu par email : l'invitation, si elle est adressée à l'utilisateur connecté. */
  resolveInvitation(token: string): Promise<Invitation>;
  acceptInvitation(invitationId: string): Promise<Invitation>;
  declineInvitation(invitationId: string): Promise<Invitation>;

  units(orgId: string): Promise<Unit[]>;
  createUnit(orgId: string, input: UnitInput): Promise<Unit>;
  updateUnit(orgId: string, unitId: string, input: UnitInput): Promise<Unit>;
  /** Un département doit être vide d'équipes. */
  deleteUnit(orgId: string, unitId: string): Promise<void>;

  profiles(orgId: string): Promise<Page<ProfileSummary>>;
  /** Profil d'entreprise, propriété de l'organisation. */
  createProfile(
    orgId: string,
    details: ProfileDetails & { slug?: string | undefined },
  ): Promise<Profile>;
  cards(orgId: string): Promise<Page<Card>>;
  /** Carte d'entreprise en brouillon, sur un profil d'entreprise. */
  createCard(
    orgId: string,
    input: {
      profileId: string;
      label: string;
      headline?: string | undefined;
      alias?: string | undefined;
      holderMembershipId?: string | undefined;
    },
  ): Promise<Card>;
  /** L'URL de la carte ne change pas. */
  assignHolder(orgId: string, cardId: string, membershipId: string): Promise<Card>;
  releaseHolder(orgId: string, cardId: string): Promise<Card>;
  /** Cartes d'entreprise dont l'utilisateur connecté est titulaire. */
  assignedCards(): Promise<Page<Card>>;

  design(orgId: string): Promise<CardDesign>;
  /** Design imposé à toutes les cartes de l'entreprise. */
  saveDesign(orgId: string, input: CardDesignInput): Promise<CardDesign>;
  resetDesign(orgId: string): Promise<CardDesign>;

  analytics(orgId: string, range: DateRange): Promise<OrganizationAnalytics>;
};
