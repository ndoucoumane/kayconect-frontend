import type { Page } from '@/types/common';
import type {
  Media,
  Profile,
  ProfileDetails,
  ProfileLink,
  ProfileLinkInput,
  ProfileSummary,
  SlugAvailability,
  SocialLink,
  Visibility,
} from '@/types/profile';

/** Contraintes de fichiers imposées par le backend. */
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;
export const DOCUMENT_TYPES = ['application/pdf'];
export const MAX_DOCUMENTS = 10;
export const MAX_SOCIAL_LINKS = 15;

export type ProfilesService = {
  list(): Promise<Page<ProfileSummary>>;
  get(profileId: string): Promise<Profile>;
  create(details: ProfileDetails): Promise<Profile>;
  /** Remplacement complet : un champ absent est effacé. */
  update(profileId: string, details: ProfileDetails): Promise<Profile>;
  /** Disponibilité d'un identifiant public de profil (unique sur toute la plateforme). */
  checkSlug(slug: string): Promise<SlugAvailability>;
  changeSlug(profileId: string, slug: string): Promise<Profile>;
  /** Un profil désactivé est conservé mais n'est plus exposé publiquement. */
  setActive(profileId: string, active: boolean): Promise<Profile>;
  /** Liste complète des réseaux, dans l'ordre d'affichage. */
  /** Remplace les réseaux sociaux ; le backend renvoie la liste enregistrée. */
  setSocialLinks(profileId: string, links: SocialLink[]): Promise<SocialLink[]>;
  addLink(profileId: string, link: ProfileLinkInput): Promise<ProfileLink>;
  updateLink(profileId: string, linkId: string, link: ProfileLinkInput): Promise<ProfileLink>;
  deleteLink(profileId: string, linkId: string): Promise<void>;
  uploadPhoto(profileId: string, file: File): Promise<Media>;
  deletePhoto(profileId: string): Promise<void>;
  uploadDocument(
    profileId: string,
    file: File,
    title: string,
    visibility: Visibility,
  ): Promise<Media>;
  deleteDocument(profileId: string, documentId: string): Promise<void>;
};
