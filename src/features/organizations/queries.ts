import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { cardKeys } from '@/features/cards/queries';
import type { DateRange } from '@/types/analytics';
import type { CardDesignInput } from '@/types/design';
import type { OrganizationInput, OrganizationRole, UnitInput } from '@/types/organization';
import type { ProfileDetails } from '@/types/profile';
import { organizationsService as service } from './api';

export const organizationKeys = {
  all: ['organizations'] as const,
  list: ['organizations', 'list'] as const,
  myInvitations: ['organizations', 'my-invitations'] as const,
  assignedCards: ['organizations', 'assigned-cards'] as const,
  scope: (orgId: string) => ['organizations', orgId] as const,
  detail: (orgId: string) => ['organizations', orgId, 'detail'] as const,
  members: (orgId: string) => ['organizations', orgId, 'members'] as const,
  invitations: (orgId: string) => ['organizations', orgId, 'invitations'] as const,
  units: (orgId: string) => ['organizations', orgId, 'units'] as const,
  profiles: (orgId: string) => ['organizations', orgId, 'profiles'] as const,
  cards: (orgId: string) => ['organizations', orgId, 'cards'] as const,
  design: (orgId: string) => ['organizations', orgId, 'design'] as const,
  analytics: (orgId: string, range: DateRange) =>
    ['organizations', orgId, 'analytics', range.from, range.to] as const,
};

export const organizationsQuery = () =>
  queryOptions({ queryKey: organizationKeys.list, queryFn: () => service.list() });
export const organizationQuery = (orgId: string) =>
  queryOptions({ queryKey: organizationKeys.detail(orgId), queryFn: () => service.get(orgId) });
export const membersQuery = (orgId: string) =>
  queryOptions({
    queryKey: organizationKeys.members(orgId),
    queryFn: () => service.members(orgId),
  });
export const organizationInvitationsQuery = (orgId: string) =>
  queryOptions({
    queryKey: organizationKeys.invitations(orgId),
    queryFn: () => service.invitations(orgId),
  });
export const unitsQuery = (orgId: string) =>
  queryOptions({ queryKey: organizationKeys.units(orgId), queryFn: () => service.units(orgId) });
export const organizationProfilesQuery = (orgId: string) =>
  queryOptions({
    queryKey: organizationKeys.profiles(orgId),
    queryFn: () => service.profiles(orgId),
  });
export const organizationCardsQuery = (orgId: string) =>
  queryOptions({ queryKey: organizationKeys.cards(orgId), queryFn: () => service.cards(orgId) });
export const organizationDesignQuery = (orgId: string) =>
  queryOptions({ queryKey: organizationKeys.design(orgId), queryFn: () => service.design(orgId) });
export const organizationAnalyticsQuery = (orgId: string, range: DateRange) =>
  queryOptions({
    queryKey: organizationKeys.analytics(orgId, range),
    queryFn: () => service.analytics(orgId, range),
    staleTime: 5 * 60_000,
  });
export const myInvitationsQuery = () =>
  queryOptions({
    queryKey: organizationKeys.myInvitations,
    queryFn: () => service.myInvitations(),
  });
export const assignedCardsQuery = () =>
  queryOptions({
    queryKey: organizationKeys.assignedCards,
    queryFn: () => service.assignedCards(),
  });

/** Après une modification : tout ce qui concerne les organisations est relu. */
function useInvalidate() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: organizationKeys.all }),
      queryClient.invalidateQueries({ queryKey: cardKeys.all }),
    ]);
}

/** Mutation qui relit les données des organisations une fois réussie. */
function useOrgMutation<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn, onSuccess: invalidate });
}

export const useCreateOrganization = () =>
  useOrgMutation((input: OrganizationInput) => service.create(input));
export const useUpdateOrganization = (orgId: string) =>
  useOrgMutation((input: OrganizationInput) => service.update(orgId, input));
export const useUploadLogo = (orgId: string) =>
  useOrgMutation((file: File) => service.uploadLogo(orgId, file));
export const useDeleteLogo = (orgId: string) => useOrgMutation(() => service.deleteLogo(orgId));

export const useChangeRole = (orgId: string) =>
  useOrgMutation(({ membershipId, role }: { membershipId: string; role: OrganizationRole }) =>
    service.changeRole(orgId, membershipId, role),
  );
export const useAssignUnits = (orgId: string) =>
  useOrgMutation(
    ({
      membershipId,
      departmentId,
      teamIds,
    }: {
      membershipId: string;
      departmentId?: string | undefined;
      teamIds: string[];
    }) => service.assignUnits(orgId, membershipId, { departmentId, teamIds }),
  );
export const useRemoveMember = (orgId: string) =>
  useOrgMutation((membershipId: string) => service.removeMember(orgId, membershipId));
export const useLeaveOrganization = (orgId: string) => useOrgMutation(() => service.leave(orgId));

export const useInvite = (orgId: string) =>
  useOrgMutation((invitation: { email: string; role: OrganizationRole }) =>
    service.invite(orgId, invitation),
  );
export const useResendInvitation = (orgId: string) =>
  useOrgMutation((invitationId: string) => service.resendInvitation(orgId, invitationId));
export const useRevokeInvitation = (orgId: string) =>
  useOrgMutation((invitationId: string) => service.revokeInvitation(orgId, invitationId));
export const useAcceptInvitation = () =>
  useOrgMutation((invitationId: string) => service.acceptInvitation(invitationId));
export const useDeclineInvitation = () =>
  useOrgMutation((invitationId: string) => service.declineInvitation(invitationId));

export const useCreateUnit = (orgId: string) =>
  useOrgMutation((input: UnitInput) => service.createUnit(orgId, input));
export const useUpdateUnit = (orgId: string) =>
  useOrgMutation(({ unitId, input }: { unitId: string; input: UnitInput }) =>
    service.updateUnit(orgId, unitId, input),
  );
export const useDeleteUnit = (orgId: string) =>
  useOrgMutation((unitId: string) => service.deleteUnit(orgId, unitId));

export const useCreateOrganizationCard = (orgId: string) =>
  useOrgMutation(
    async ({
      profile,
      card,
    }: {
      profile: ProfileDetails;
      card: {
        label: string;
        headline?: string | undefined;
        holderMembershipId?: string | undefined;
      };
    }) => {
      const created = await service.createProfile(orgId, profile);
      return service.createCard(orgId, { ...card, profileId: created.id });
    },
  );
export const useAssignHolder = (orgId: string) =>
  useOrgMutation(({ cardId, membershipId }: { cardId: string; membershipId: string }) =>
    service.assignHolder(orgId, cardId, membershipId),
  );
export const useReleaseHolder = (orgId: string) =>
  useOrgMutation((cardId: string) => service.releaseHolder(orgId, cardId));

export const useSaveOrganizationDesign = (orgId: string) =>
  useOrgMutation((input: CardDesignInput) => service.saveDesign(orgId, input));
export const useResetOrganizationDesign = (orgId: string) =>
  useOrgMutation(() => service.resetDesign(orgId));
