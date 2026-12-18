import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Page } from '@/types/common';
import type {
  Media,
  Profile,
  ProfileLink,
  ProfileSummary,
  SlugAvailability,
  SocialLink,
} from '@/types/profile';
import type { ProfilesService } from './profiles-service';

function fileForm(file: File) {
  const form = new FormData();
  form.append('file', file);
  return form;
}

export const profilesApi: ProfilesService = {
  async list() {
    const { data } = await httpClient.get<Page<ProfileSummary>>(endpoints.profiles.list, {
      params: { size: 100 },
    });
    return data;
  },

  async get(profileId) {
    const { data } = await httpClient.get<Profile>(endpoints.profiles.detail(profileId));
    return data;
  },

  async create(details) {
    const { data } = await httpClient.post<Profile>(endpoints.profiles.list, details);
    return data;
  },

  async update(profileId, details) {
    const { data } = await httpClient.put<Profile>(endpoints.profiles.detail(profileId), details);
    return data;
  },

  async checkSlug(slug) {
    const { data } = await httpClient.get<SlugAvailability>(endpoints.profiles.slugAvailability, {
      params: { slug },
    });
    return data;
  },

  async changeSlug(profileId, slug) {
    const { data } = await httpClient.put<Profile>(endpoints.profiles.slug(profileId), { slug });
    return data;
  },

  async setActive(profileId, active) {
    const { data } = await httpClient.post<Profile>(
      endpoints.profiles.activation(profileId, active ? 'activate' : 'deactivate'),
    );
    return data;
  },

  async setSocialLinks(profileId, socialLinks) {
    const { data } = await httpClient.put<SocialLink[]>(endpoints.profiles.socialLinks(profileId), {
      socialLinks,
    });
    return data;
  },

  async addLink(profileId, link) {
    const { data } = await httpClient.post<ProfileLink>(endpoints.profiles.links(profileId), link);
    return data;
  },

  async updateLink(profileId, linkId, link) {
    const { data } = await httpClient.put<ProfileLink>(
      endpoints.profiles.link(profileId, linkId),
      link,
    );
    return data;
  },

  async deleteLink(profileId, linkId) {
    await httpClient.delete(endpoints.profiles.link(profileId, linkId));
  },

  async uploadPhoto(profileId, file) {
    const { data } = await httpClient.put<Media>(
      endpoints.profiles.photo(profileId),
      fileForm(file),
    );
    return data;
  },

  async deletePhoto(profileId) {
    await httpClient.delete(endpoints.profiles.photo(profileId));
  },

  async uploadDocument(profileId, file, title, visibility) {
    const { data } = await httpClient.post<Media>(
      endpoints.profiles.documents(profileId),
      fileForm(file),
      {
        params: { title, visibility },
      },
    );
    return data;
  },

  async deleteDocument(profileId, documentId) {
    await httpClient.delete(endpoints.profiles.document(profileId, documentId));
  },
};
