import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Card } from '@/types/card';
import type { Page } from '@/types/common';
import type { CardDesign } from '@/types/design';
import type {
  Invitation,
  Member,
  Organization,
  OrganizationAnalytics,
  OrganizationSummary,
  Unit,
} from '@/types/organization';
import type { Profile, ProfileSummary } from '@/types/profile';
import type { OrganizationsService } from './organizations-service';

const e = endpoints.organizations;

export const organizationsApi: OrganizationsService = {
  async list() {
    const { data } = await httpClient.get<Page<OrganizationSummary>>(e.list, {
      params: { size: 50 },
    });
    return data;
  },
  async get(orgId) {
    const { data } = await httpClient.get<Organization>(e.detail(orgId));
    return data;
  },
  async create(input) {
    const { data } = await httpClient.post<Organization>(e.list, input);
    return data;
  },
  async update(orgId, input) {
    const { data } = await httpClient.put<Organization>(e.detail(orgId), input);
    return data;
  },
  async uploadLogo(orgId, file) {
    const form = new FormData();
    form.append('file', file);
    const { data } = await httpClient.put<Organization>(e.logo(orgId), form);
    return data;
  },
  async deleteLogo(orgId) {
    await httpClient.delete(e.logo(orgId));
  },

  async members(orgId) {
    const { data } = await httpClient.get<Page<Member>>(e.members(orgId), {
      params: { size: 200 },
    });
    return data;
  },
  async changeRole(orgId, membershipId, role) {
    const { data } = await httpClient.patch<Member>(e.member(orgId, membershipId), { role });
    return data;
  },
  async assignUnits(orgId, membershipId, { departmentId, teamIds }) {
    const { data } = await httpClient.put<Unit[]>(e.memberUnits(orgId, membershipId), {
      departmentId,
      teamIds,
    });
    return data;
  },
  async removeMember(orgId, membershipId) {
    await httpClient.delete(e.member(orgId, membershipId));
  },
  async leave(orgId) {
    await httpClient.post(e.leave(orgId));
  },

  async invitations(orgId) {
    const { data } = await httpClient.get<Page<Invitation>>(e.invitations(orgId), {
      params: { size: 100 },
    });
    return data;
  },
  async invite(orgId, invitation) {
    const { data } = await httpClient.post<Invitation>(e.invitations(orgId), invitation);
    return data;
  },
  async resendInvitation(orgId, invitationId) {
    const { data } = await httpClient.post<Invitation>(
      e.invitationAction(orgId, invitationId, 'resend'),
    );
    return data;
  },
  async revokeInvitation(orgId, invitationId) {
    const { data } = await httpClient.post<Invitation>(
      e.invitationAction(orgId, invitationId, 'revoke'),
    );
    return data;
  },

  async myInvitations() {
    const { data } = await httpClient.get<Invitation[]>(endpoints.invitations.mine);
    return data;
  },
  async resolveInvitation(token) {
    const { data } = await httpClient.post<Invitation>(endpoints.invitations.resolve, { token });
    return data;
  },
  async acceptInvitation(invitationId) {
    const { data } = await httpClient.post<Invitation>(
      endpoints.invitations.action(invitationId, 'accept'),
    );
    return data;
  },
  async declineInvitation(invitationId) {
    const { data } = await httpClient.post<Invitation>(
      endpoints.invitations.action(invitationId, 'decline'),
    );
    return data;
  },

  async units(orgId) {
    const { data } = await httpClient.get<Unit[]>(e.units(orgId));
    return data;
  },
  async createUnit(orgId, input) {
    const { data } = await httpClient.post<Unit>(e.units(orgId), input);
    return data;
  },
  async updateUnit(orgId, unitId, input) {
    const { data } = await httpClient.put<Unit>(e.unit(orgId, unitId), input);
    return data;
  },
  async deleteUnit(orgId, unitId) {
    await httpClient.delete(e.unit(orgId, unitId));
  },

  async profiles(orgId) {
    const { data } = await httpClient.get<Page<ProfileSummary>>(e.profiles(orgId), {
      params: { size: 200 },
    });
    return data;
  },
  async createProfile(orgId, details) {
    const { data } = await httpClient.post<Profile>(e.profiles(orgId), details);
    return data;
  },
  async cards(orgId) {
    const { data } = await httpClient.get<Page<Card>>(e.cards(orgId), { params: { size: 200 } });
    return data;
  },
  async createCard(orgId, input) {
    const { data } = await httpClient.post<Card>(e.cards(orgId), input);
    return data;
  },
  async assignHolder(orgId, cardId, membershipId) {
    const { data } = await httpClient.put<Card>(e.cardHolder(orgId, cardId), { membershipId });
    return data;
  },
  async releaseHolder(orgId, cardId) {
    const { data } = await httpClient.delete<Card>(e.cardHolder(orgId, cardId));
    return data;
  },
  async assignedCards() {
    const { data } = await httpClient.get<Page<Card>>(endpoints.cards.assigned, {
      params: { size: 100 },
    });
    return data;
  },

  async design(orgId) {
    const { data } = await httpClient.get<CardDesign>(e.design(orgId));
    return data;
  },
  async saveDesign(orgId, input) {
    const { data } = await httpClient.put<CardDesign>(e.design(orgId), input);
    return data;
  },
  async resetDesign(orgId) {
    const { data } = await httpClient.delete<CardDesign>(e.design(orgId));
    return data;
  },

  async analytics(orgId, { from, to }) {
    const { data } = await httpClient.get<OrganizationAnalytics>(e.analytics(orgId), {
      params: { from, to },
    });
    return data;
  },
};
