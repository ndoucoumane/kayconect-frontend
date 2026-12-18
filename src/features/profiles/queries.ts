import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import type { ProfileDetails, ProfileLinkInput, SocialLink, Visibility } from '@/types/profile';
import { profilesService } from './api';

export const profileKeys = {
  all: ['profiles'] as const,
  list: () => [...profileKeys.all, 'list'] as const,
  detail: (profileId: string) => [...profileKeys.all, 'detail', profileId] as const,
  slug: (slug: string) => [...profileKeys.all, 'slug', slug] as const,
};

export const profilesListQuery = () =>
  queryOptions({ queryKey: profileKeys.list(), queryFn: () => profilesService.list() });

export const profileQuery = (profileId: string) =>
  queryOptions({
    queryKey: profileKeys.detail(profileId),
    queryFn: () => profilesService.get(profileId),
  });

function useInvalidateProfiles() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: profileKeys.all });
}

export function useCreateProfile() {
  const invalidate = useInvalidateProfiles();
  return useMutation({
    mutationFn: (details: ProfileDetails) => profilesService.create(details),
    onSuccess: invalidate,
  });
}

export function useSaveProfile(profileId: string) {
  const invalidate = useInvalidateProfiles();
  return useMutation({
    mutationFn: async ({
      details,
      socialLinks,
    }: {
      details: ProfileDetails;
      socialLinks: SocialLink[];
    }) => {
      await profilesService.update(profileId, details);
      return profilesService.setSocialLinks(profileId, socialLinks);
    },
    onSuccess: invalidate,
  });
}

export function useProfileLinks(profileId: string) {
  const invalidate = useInvalidateProfiles();
  const save = useMutation({
    mutationFn: ({ linkId, link }: { linkId?: string | undefined; link: ProfileLinkInput }) =>
      linkId
        ? profilesService.updateLink(profileId, linkId, link)
        : profilesService.addLink(profileId, link),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (linkId: string) => profilesService.deleteLink(profileId, linkId),
    onSuccess: invalidate,
  });
  return { save, remove };
}

export function useProfilePhoto(profileId: string) {
  const invalidate = useInvalidateProfiles();
  const upload = useMutation({
    mutationFn: (file: File) => profilesService.uploadPhoto(profileId, file),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: () => profilesService.deletePhoto(profileId),
    onSuccess: invalidate,
  });
  return { upload, remove };
}

export function useProfileDocuments(profileId: string) {
  const invalidate = useInvalidateProfiles();
  const upload = useMutation({
    mutationFn: ({
      file,
      title,
      visibility,
    }: {
      file: File;
      title: string;
      visibility: Visibility;
    }) => profilesService.uploadDocument(profileId, file, title, visibility),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (documentId: string) => profilesService.deleteDocument(profileId, documentId),
    onSuccess: invalidate,
  });
  return { upload, remove };
}

export function useChangeSlug(profileId: string) {
  const invalidate = useInvalidateProfiles();
  return useMutation({
    mutationFn: (slug: string) => profilesService.changeSlug(profileId, slug),
    onSuccess: invalidate,
  });
}

export function useProfileActivation(profileId: string) {
  const invalidate = useInvalidateProfiles();
  return useMutation({
    mutationFn: (active: boolean) => profilesService.setActive(profileId, active),
    onSuccess: invalidate,
  });
}
