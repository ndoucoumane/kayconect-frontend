import { env } from '@/config/env';
import { currentDemoAccountId, demoAccountById } from '@/features/auth/api/auth-mock';
import { applyOverrides } from '@/features/design/design-logic';
import { DEFAULT_TEMPLATE_KEY } from '@/features/design/default-design';
import { emptyTotals } from '@/features/analytics/aggregate';
import { demoPlans } from '@/features/pricing/api/pricing-mock';
import { suggestIdentifier } from '@/lib/public-identifier';
import {
  allDemoProfiles,
  demoAccount,
  demoDelay,
  demoNow,
  demoOrganizations,
  randomPublicId,
  saveDemoStore,
  type DemoOrganization,
} from '@/mocks/demo-store';
import { demoTemplates } from '@/mocks/demo-templates';
import { ApiError } from '@/services/api/api-error';
import type { Card } from '@/types/card';
import type { Page } from '@/types/common';
import type { CardDesign } from '@/types/design';
import type { Invitation, Member, Organization, Permission, Unit } from '@/types/organization';
import type { Profile, ProfileSummary } from '@/types/profile';
import { can } from '../permissions';
import type { OrganizationsService } from './organizations-service';

/**
 * DÉMONSTRATION : organisations partagées entre les comptes de démonstration. Reproduit les règles
 * du backend (permissions par rôle, dernier propriétaire, invitation unique par adresse, sièges,
 * département vide avant suppression, cartes sur un profil d'entreprise).
 */
const DAY_MS = 86_400_000;
const INVITATION_TTL_DAYS = 7;

const rule = (code: string, message: string, status = 422) =>
  new ApiError(message, { status, code });

const page = <T>(content: T[]): Page<T> => ({
  content: structuredClone(content),
  page: 0,
  size: content.length,
  totalElements: content.length,
  totalPages: content.length > 0 ? 1 : 0,
});

function me() {
  const accountId = currentDemoAccountId();
  if (!accountId) throw rule('UNAUTHORIZED', 'Votre session a expiré.', 401);
  return accountId;
}

/** Organisation et appartenance du compte connecté ; vérifie la permission demandée. */
function access(orgId: string, permission: Permission) {
  const accountId = me();
  const org = demoOrganizations()[orgId];
  const membership = org?.members.find((member) => member.accountId === accountId);
  if (!org || !membership) throw rule('NOT_FOUND', 'Organisation introuvable.', 404);
  if (!can(membership.role, permission)) {
    throw rule('FORBIDDEN', 'Votre rôle ne permet pas cette action.', 403);
  }
  return { org, membership, accountId };
}

const view = (org: DemoOrganization, accountId: string): Organization =>
  structuredClone({
    ...org.organization,
    myRole: org.members.find((member) => member.accountId === accountId)!.role,
  });

function toMember(org: DemoOrganization, member: DemoOrganization['members'][number]): Member {
  const account = demoAccountById(member.accountId);
  return {
    membershipId: member.membershipId,
    userId: member.accountId,
    email: account?.email ?? '',
    firstName: account?.firstName ?? '',
    lastName: account?.lastName ?? '',
    role: member.role,
    joinedAt: member.joinedAt,
    department: org.units.find((unit) => unit.id === member.departmentId),
    teams: org.units.filter((unit) => member.teamIds.includes(unit.id)),
  };
}

function owners(org: DemoOrganization) {
  return org.members.filter((member) => member.role === 'ORGANIZATION_OWNER');
}

function refreshInvitations(org: DemoOrganization) {
  const now = demoNow();
  for (const invitation of org.invitations) {
    if (invitation.status === 'PENDING' && invitation.expiresAt < now)
      invitation.status = 'EXPIRED';
  }
}

const publicInvitation = ({ token: _token, ...invitation }: Invitation & { token: string }) =>
  structuredClone(invitation);

function myEmail() {
  return demoAccountById(me())?.email ?? '';
}

function findInvitation(invitationId: string) {
  for (const org of Object.values(demoOrganizations())) {
    refreshInvitations(org);
    const invitation = org.invitations.find((item) => item.id === invitationId);
    if (invitation) return { org, invitation };
  }
  throw rule('NOT_FOUND', 'Invitation introuvable.', 404);
}

function respond(invitationId: string, accept: boolean) {
  const { org, invitation } = findInvitation(invitationId);
  if (invitation.email !== myEmail()) throw rule('NOT_FOUND', 'Invitation introuvable.', 404);
  if (invitation.status !== 'PENDING') {
    throw rule('INVITATION_NOT_PENDING', 'Cette invitation n’est plus valable.');
  }
  invitation.status = accept ? 'ACCEPTED' : 'DECLINED';
  invitation.respondedAt = demoNow();
  if (accept && !org.members.some((member) => member.accountId === me())) {
    org.members.push({
      membershipId: crypto.randomUUID(),
      accountId: me(),
      role: invitation.role,
      joinedAt: demoNow(),
      teamIds: [],
    });
  }
  saveDemoStore();
  return publicInvitation(invitation);
}

function designOf(org: DemoOrganization): CardDesign {
  const stored = org.design;
  const template =
    demoTemplates.find((item) => item.key === (stored?.templateKey ?? DEFAULT_TEMPLATE_KEY)) ??
    demoTemplates[0]!;
  return structuredClone({
    cardId: '',
    templateKey: template.key,
    templateName: template.name,
    templateTier: template.tier,
    templateVersion: stored?.version ?? template.latestVersion,
    upgradeAvailable: false,
    managedByOrganization: true,
    customized: Boolean(stored?.overrides),
    overrides: stored?.overrides,
    design: applyOverrides(template.design, stored?.overrides),
  });
}

export const organizationsMock: OrganizationsService = {
  async list() {
    await demoDelay(250);
    const accountId = me();
    const mine = Object.values(demoOrganizations())
      .filter((org) => org.members.some((member) => member.accountId === accountId))
      .map((org) => {
        const { id, name, slug, logoUrl, status } = org.organization;
        return { id, name, slug, logoUrl, status, myRole: view(org, accountId).myRole };
      });
    return page(mine);
  },

  async get(orgId) {
    await demoDelay(250);
    const { org, accountId } = access(orgId, 'ORGANIZATION_READ');
    return view(org, accountId);
  },

  async create(input) {
    await demoDelay();
    const accountId = me();
    const now = demoNow();
    const base = suggestIdentifier(input.name) || 'organisation';
    const taken = new Set(Object.values(demoOrganizations()).map((org) => org.organization.slug));
    let slug = base;
    for (let index = 2; taken.has(slug); index += 1) slug = `${base}-${index}`;
    const id = crypto.randomUUID();
    const org: DemoOrganization = {
      organization: {
        ...input,
        id,
        slug,
        status: 'ACTIVE',
        countryCode: input.countryCode ?? 'SN',
        settings: { defaultLocale: 'fr', timezone: 'Africa/Dakar' },
        createdAt: now,
        updatedAt: now,
      },
      members: [
        {
          membershipId: crypto.randomUUID(),
          accountId,
          role: 'ORGANIZATION_OWNER',
          joinedAt: now,
          teamIds: [],
        },
      ],
      invitations: [],
      units: [],
      profiles: [],
      cards: [],
    };
    demoOrganizations()[id] = org;
    saveDemoStore();
    return view(org, accountId);
  },

  async update(orgId, input) {
    await demoDelay();
    const { org, accountId } = access(orgId, 'ORGANIZATION_UPDATE');
    const { id, slug, status, logoUrl, settings, createdAt } = org.organization;
    org.organization = {
      ...input,
      id,
      slug,
      status,
      logoUrl,
      settings,
      createdAt,
      updatedAt: demoNow(),
    };
    saveDemoStore();
    return view(org, accountId);
  },

  async uploadLogo(orgId, file) {
    await demoDelay();
    const { org, accountId } = access(orgId, 'BRANDING_MANAGE');
    if (!file.type.startsWith('image/')) throw rule('INVALID_FILE', 'Le logo doit être une image.');
    org.organization.logoUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
    saveDemoStore();
    return view(org, accountId);
  },

  async deleteLogo(orgId) {
    await demoDelay();
    const { org } = access(orgId, 'BRANDING_MANAGE');
    org.organization.logoUrl = undefined;
    saveDemoStore();
  },

  async members(orgId) {
    await demoDelay(250);
    const { org } = access(orgId, 'MEMBER_READ');
    return page(org.members.map((member) => toMember(org, member)));
  },

  async changeRole(orgId, membershipId, role) {
    await demoDelay();
    const { org, membership } = access(orgId, 'MEMBER_MANAGE');
    const target = org.members.find((member) => member.membershipId === membershipId);
    if (!target) throw rule('NOT_FOUND', 'Membre introuvable.', 404);
    const touchesOwner = role === 'ORGANIZATION_OWNER' || target.role === 'ORGANIZATION_OWNER';
    if (touchesOwner && !can(membership.role, 'MEMBER_MANAGE_OWNERS')) {
      throw rule('FORBIDDEN', 'Seul un propriétaire gère les propriétaires.', 403);
    }
    if (
      target.role === 'ORGANIZATION_OWNER' &&
      role !== 'ORGANIZATION_OWNER' &&
      owners(org).length === 1
    ) {
      throw rule('LAST_OWNER', 'Le dernier propriétaire ne peut pas être rétrogradé.', 409);
    }
    target.role = role;
    saveDemoStore();
    return toMember(org, target);
  },

  async assignUnits(orgId, membershipId, { departmentId, teamIds }) {
    await demoDelay();
    const { org } = access(orgId, 'TEAM_MANAGE');
    const target = org.members.find((member) => member.membershipId === membershipId);
    if (!target) throw rule('NOT_FOUND', 'Membre introuvable.', 404);
    const department = departmentId
      ? org.units.find((unit) => unit.id === departmentId)
      : undefined;
    if (departmentId && department?.type !== 'DEPARTMENT') {
      throw rule('UNIT_TYPE_MISMATCH', 'Type d’unité incohérent.');
    }
    if (teamIds.some((id) => org.units.find((unit) => unit.id === id)?.type !== 'TEAM')) {
      throw rule('UNIT_TYPE_MISMATCH', 'Type d’unité incohérent.');
    }
    target.departmentId = departmentId;
    target.teamIds = [...teamIds];
    saveDemoStore();
    return structuredClone(
      org.units.filter((unit) => unit.id === departmentId || teamIds.includes(unit.id)),
    );
  },

  async removeMember(orgId, membershipId) {
    await demoDelay();
    const { org, membership } = access(orgId, 'MEMBER_MANAGE');
    const target = org.members.find((member) => member.membershipId === membershipId);
    if (!target) throw rule('NOT_FOUND', 'Membre introuvable.', 404);
    if (target.role === 'ORGANIZATION_OWNER') {
      if (!can(membership.role, 'MEMBER_MANAGE_OWNERS')) {
        throw rule('FORBIDDEN', 'Seul un propriétaire gère les propriétaires.', 403);
      }
      if (owners(org).length === 1) {
        throw rule('LAST_OWNER', 'Le dernier propriétaire ne peut pas être retiré.', 409);
      }
    }
    org.members = org.members.filter((member) => member !== target);
    // Ses cartes d'entreprise sont suspendues et retirées de son nom.
    for (const card of org.cards) {
      if (card.holderUserId === target.accountId) {
        card.holderUserId = undefined;
        if (card.status === 'ACTIVE') card.status = 'SUSPENDED';
      }
    }
    saveDemoStore();
  },

  async leave(orgId) {
    await demoDelay();
    const { org, membership } = access(orgId, 'ORGANIZATION_READ');
    if (membership.role === 'ORGANIZATION_OWNER' && owners(org).length === 1) {
      throw rule(
        'LAST_OWNER',
        'Vous êtes le dernier propriétaire : désignez un autre propriétaire avant de partir.',
        409,
      );
    }
    org.members = org.members.filter((member) => member !== membership);
    saveDemoStore();
  },

  async invitations(orgId) {
    await demoDelay(250);
    const { org } = access(orgId, 'INVITATION_MANAGE');
    refreshInvitations(org);
    return page([...org.invitations].reverse().map(publicInvitation));
  },

  async invite(orgId, { email, role }) {
    await demoDelay();
    const { org, membership, accountId } = access(orgId, 'INVITATION_MANAGE');
    if (role === 'ORGANIZATION_OWNER' && !can(membership.role, 'MEMBER_MANAGE_OWNERS')) {
      throw rule('FORBIDDEN', 'Seul un propriétaire invite un propriétaire.', 403);
    }
    const address = email.trim().toLowerCase();
    refreshInvitations(org);
    if (org.members.some((member) => demoAccountById(member.accountId)?.email === address)) {
      throw rule('ALREADY_MEMBER', 'Cette personne est déjà membre de l’organisation.', 409);
    }
    if (org.invitations.some((item) => item.email === address && item.status === 'PENDING')) {
      throw rule(
        'INVITATION_PENDING',
        'Une invitation est déjà en attente pour cette adresse.',
        409,
      );
    }
    const inviter = demoAccountById(accountId);
    const invitation = {
      id: crypto.randomUUID(),
      token: crypto.randomUUID(),
      organizationId: orgId,
      organizationName: org.organization.name,
      email: address,
      role,
      status: 'PENDING' as const,
      expiresAt: new Date(Date.now() + INVITATION_TTL_DAYS * DAY_MS).toISOString(),
      invitedBy: inviter ? `${inviter.firstName} ${inviter.lastName}` : undefined,
      createdAt: demoNow(),
    };
    org.invitations.push(invitation);
    saveDemoStore();
    return publicInvitation(invitation);
  },

  async resendInvitation(orgId, invitationId) {
    await demoDelay();
    const { org } = access(orgId, 'INVITATION_MANAGE');
    refreshInvitations(org);
    const invitation = org.invitations.find((item) => item.id === invitationId);
    if (!invitation) throw rule('NOT_FOUND', 'Invitation introuvable.', 404);
    if (invitation.status !== 'PENDING' && invitation.status !== 'EXPIRED') {
      throw rule('INVITATION_NOT_PENDING', 'Cette invitation n’est plus en attente.');
    }
    invitation.token = crypto.randomUUID();
    invitation.status = 'PENDING';
    invitation.expiresAt = new Date(Date.now() + INVITATION_TTL_DAYS * DAY_MS).toISOString();
    saveDemoStore();
    return publicInvitation(invitation);
  },

  async revokeInvitation(orgId, invitationId) {
    await demoDelay();
    const { org } = access(orgId, 'INVITATION_MANAGE');
    const invitation = org.invitations.find((item) => item.id === invitationId);
    if (!invitation) throw rule('NOT_FOUND', 'Invitation introuvable.', 404);
    if (invitation.status !== 'PENDING') {
      throw rule('INVITATION_NOT_PENDING', 'Cette invitation n’est plus en attente.');
    }
    invitation.status = 'REVOKED';
    invitation.respondedAt = demoNow();
    saveDemoStore();
    return publicInvitation(invitation);
  },

  async myInvitations() {
    await demoDelay(250);
    const email = myEmail();
    return Object.values(demoOrganizations()).flatMap((org) => {
      refreshInvitations(org);
      return org.invitations
        .filter((item) => item.email === email && item.status === 'PENDING')
        .map(publicInvitation);
    });
  },

  async resolveInvitation(token) {
    await demoDelay();
    for (const org of Object.values(demoOrganizations())) {
      refreshInvitations(org);
      const invitation = org.invitations.find((item) => item.token === token);
      if (invitation) {
        if (invitation.email !== myEmail()) {
          throw rule(
            'INVITATION_OTHER_ACCOUNT',
            `Cette invitation est adressée à ${invitation.email} : connectez-vous avec ce compte.`,
            403,
          );
        }
        return publicInvitation(invitation);
      }
    }
    throw rule('NOT_FOUND', 'Ce lien d’invitation est invalide ou a été remplacé.', 404);
  },

  async acceptInvitation(invitationId) {
    await demoDelay();
    return respond(invitationId, true);
  },

  async declineInvitation(invitationId) {
    await demoDelay();
    return respond(invitationId, false);
  },

  async units(orgId) {
    await demoDelay(200);
    const { org } = access(orgId, 'MEMBER_READ');
    return structuredClone(org.units);
  },

  async createUnit(orgId, input) {
    await demoDelay();
    const { org } = access(orgId, 'TEAM_MANAGE');
    if (!input.type) throw rule('UNIT_TYPE_REQUIRED', 'Choisissez un département ou une équipe.');
    if (input.parentId) {
      const parent = org.units.find((unit) => unit.id === input.parentId);
      if (input.type !== 'TEAM' || parent?.type !== 'DEPARTMENT') {
        throw rule('UNIT_TYPE_MISMATCH', 'Une équipe se rattache à un département.');
      }
    }
    const unit: Unit = {
      id: crypto.randomUUID(),
      type: input.type,
      name: input.name.trim(),
      description: input.description,
      parentId: input.parentId,
    };
    org.units.push(unit);
    saveDemoStore();
    return structuredClone(unit);
  },

  async updateUnit(orgId, unitId, input) {
    await demoDelay();
    const { org } = access(orgId, 'TEAM_MANAGE');
    const unit = org.units.find((item) => item.id === unitId);
    if (!unit) throw rule('NOT_FOUND', 'Département ou équipe introuvable.', 404);
    unit.name = input.name.trim();
    unit.description = input.description;
    if (unit.type === 'TEAM') unit.parentId = input.parentId;
    saveDemoStore();
    return structuredClone(unit);
  },

  async deleteUnit(orgId, unitId) {
    await demoDelay();
    const { org } = access(orgId, 'TEAM_MANAGE');
    if (org.units.some((unit) => unit.parentId === unitId)) {
      throw rule('UNIT_NOT_EMPTY', 'Un département doit être vide d’équipes pour être supprimé.');
    }
    org.units = org.units.filter((unit) => unit.id !== unitId);
    for (const member of org.members) {
      if (member.departmentId === unitId) member.departmentId = undefined;
      member.teamIds = member.teamIds.filter((id) => id !== unitId);
    }
    saveDemoStore();
  },

  async profiles(orgId) {
    await demoDelay(200);
    const { org } = access(orgId, 'ORGANIZATION_PROFILES_READ');
    return page(
      org.profiles.map((profile): ProfileSummary => ({
        id: profile.id,
        slug: profile.slug,
        status: profile.status,
        organizationId: orgId,
        organizationOwned: true,
        firstName: profile.firstName,
        lastName: profile.lastName,
        jobTitle: profile.jobTitle,
        companyName: profile.companyName,
        photoUrl: profile.photo?.url,
        createdAt: profile.createdAt,
      })),
    );
  },

  async createProfile(orgId, details) {
    await demoDelay();
    const { org } = access(orgId, 'ORGANIZATION_CARDS_MANAGE');
    const base = details.slug || suggestIdentifier(`${details.firstName} ${details.lastName}`);
    const taken = new Set(
      allDemoProfiles()
        .map((profile) => profile.slug)
        .concat(
          Object.values(demoOrganizations()).flatMap((item) =>
            item.profiles.map((profile) => profile.slug),
          ),
        ),
    );
    let slug = base;
    for (let index = 2; taken.has(slug); index += 1) slug = `${base}-${index}`;
    const now = demoNow();
    const profile = {
      ...details,
      id: crypto.randomUUID(),
      slug,
      organizationId: orgId,
      organizationOwned: true,
      companyName: details.companyName ?? org.organization.name,
      status: 'ACTIVE',
      contactVisibility: {
        phone: 'PUBLIC',
        whatsapp: 'PUBLIC',
        email: 'PUBLIC',
        website: 'PUBLIC',
        address: 'PRIVATE',
      },
      socialLinks: [],
      links: [],
      documents: [],
      createdAt: now,
      updatedAt: now,
    } as unknown as Profile;
    org.profiles.push(profile);
    saveDemoStore();
    return structuredClone(profile);
  },

  async cards(orgId) {
    await demoDelay(250);
    const { org } = access(orgId, 'ORGANIZATION_READ');
    return page(org.cards);
  },

  async createCard(orgId, input) {
    await demoDelay();
    const { org } = access(orgId, 'ORGANIZATION_CARDS_MANAGE');
    if (!org.profiles.some((profile) => profile.id === input.profileId)) {
      throw rule(
        'PROFILE_NOT_ORGANIZATION',
        'Choisissez un profil d’entreprise de l’organisation.',
      );
    }
    const holder = input.holderMembershipId
      ? org.members.find((member) => member.membershipId === input.holderMembershipId)
      : undefined;
    if (input.holderMembershipId && !holder) throw rule('NOT_FOUND', 'Membre introuvable.', 404);
    const publicId = randomPublicId();
    const now = demoNow();
    const card: Card = {
      id: crypto.randomUUID(),
      profileId: input.profileId,
      organizationId: orgId,
      holderUserId: holder?.accountId,
      publicId,
      permanentUrl: `${env.publicAppUrl}/cards/${publicId}`,
      alias: input.alias,
      aliasUrl: input.alias ? `${env.publicAppUrl}/c/${input.alias}` : undefined,
      label: input.label,
      headline: input.headline,
      status: 'DRAFT',
      primary: false,
      createdAt: now,
      updatedAt: now,
    };
    org.cards.push(card);
    saveDemoStore();
    return structuredClone(card);
  },

  async assignHolder(orgId, cardId, membershipId) {
    await demoDelay();
    const { org } = access(orgId, 'ORGANIZATION_CARDS_MANAGE');
    const card = org.cards.find((item) => item.id === cardId);
    const holder = org.members.find((member) => member.membershipId === membershipId);
    if (!card || !holder) throw rule('NOT_FOUND', 'Carte ou membre introuvable.', 404);
    card.holderUserId = holder.accountId;
    card.updatedAt = demoNow();
    saveDemoStore();
    return structuredClone(card);
  },

  async releaseHolder(orgId, cardId) {
    await demoDelay();
    const { org } = access(orgId, 'ORGANIZATION_CARDS_MANAGE');
    const card = org.cards.find((item) => item.id === cardId);
    if (!card) throw rule('NOT_FOUND', 'Carte introuvable.', 404);
    card.holderUserId = undefined;
    card.updatedAt = demoNow();
    saveDemoStore();
    return structuredClone(card);
  },

  async assignedCards() {
    await demoDelay(200);
    const accountId = me();
    demoAccount(accountId);
    return page(
      Object.values(demoOrganizations()).flatMap((org) =>
        org.cards.filter((card) => card.holderUserId === accountId),
      ),
    );
  },

  async design(orgId) {
    await demoDelay(200);
    const { org } = access(orgId, 'ORGANIZATION_READ');
    return designOf(org);
  },

  async saveDesign(orgId, input) {
    await demoDelay();
    const { org } = access(orgId, 'BRANDING_MANAGE');
    const template = demoTemplates.find((item) => item.key === input.templateKey);
    if (!template) throw rule('TEMPLATE_UNAVAILABLE', 'Ce modèle n’est pas disponible.');
    // Comme le backend : les modèles premium dépendent de l'offre de l'organisation.
    const premium = demoPlans.find(
      (plan) => plan.code === org.subscription?.planCode,
    )?.premiumTemplates;
    if (template.tier === 'PREMIUM' && !premium) {
      throw rule('TEMPLATE_PREMIUM', 'Ce modèle est réservé aux offres premium.');
    }
    org.design = {
      templateKey: template.key,
      version: template.latestVersion,
      overrides: input.overrides,
    };
    saveDemoStore();
    return designOf(org);
  },

  async resetDesign(orgId) {
    await demoDelay();
    const { org } = access(orgId, 'BRANDING_MANAGE');
    org.design = undefined;
    saveDemoStore();
    return designOf(org);
  },

  async analytics(orgId, { from, to }) {
    await demoDelay(250);
    const { org } = access(orgId, 'ANALYTICS_READ');
    // Démonstration : les cartes d'entreprise n'ont pas encore d'activité enregistrée.
    const holders = new Map<string, number>();
    for (const card of org.cards) {
      if (card.holderUserId)
        holders.set(card.holderUserId, (holders.get(card.holderUserId) ?? 0) + 1);
    }
    return {
      organizationId: orgId,
      from,
      to,
      totals: emptyTotals(),
      cards: org.cards.map((card) => ({
        cardId: card.id,
        publicId: card.publicId,
        label: card.label,
        holderUserId: card.holderUserId,
        totals: emptyTotals(),
      })),
      collaborators: [...holders.entries()].map(([userId, cards]) => {
        const account = demoAccountById(userId);
        return {
          userId,
          firstName: account?.firstName ?? '',
          lastName: account?.lastName ?? '',
          cards,
          totals: emptyTotals(),
        };
      }),
    };
  },
};
