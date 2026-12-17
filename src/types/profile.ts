import type { IdentifierAvailability } from '@/lib/public-identifier';

/** Backend : profiles.domain.ProfileStatus (INACTIVE = désactivé par son propriétaire, non exposé). */
export type ProfileStatus = 'ACTIVE' | 'INACTIVE';

/** Visibilité d'une information sur la carte publique (backend : profiles.domain.Visibility). */
export type Visibility = 'PUBLIC' | 'PRIVATE';

/** Backend : profiles.domain.SocialPlatform. */
export type SocialPlatform =
  | 'LINKEDIN'
  | 'X'
  | 'FACEBOOK'
  | 'INSTAGRAM'
  | 'TIKTOK'
  | 'YOUTUBE'
  | 'GITHUB'
  | 'BEHANCE'
  | 'OTHER';

/** Backend : profiles.domain.ProfileLinkType. */
export type ProfileLinkType = 'LINK' | 'PORTFOLIO';

/** Fichier d'un profil (backend : profiles.web.MediaResponse). `url` est temporaire (pré-signée). */
export type Media = {
  id: string;
  title?: string | undefined;
  filename: string;
  contentType: string;
  sizeBytes: number;
  visibility?: Visibility | undefined;
  url: string;
  createdAt: string;
};

/** Visibilité des coordonnées ; valeurs absentes = défaut (public, sauf l'adresse). */
export type ContactVisibility = {
  phone?: Visibility | undefined;
  whatsapp?: Visibility | undefined;
  email?: Visibility | undefined;
  website?: Visibility | undefined;
  address?: Visibility | undefined;
};

export type SocialLink = {
  platform: SocialPlatform;
  url: string;
  visibility?: Visibility | undefined;
};

export type ProfileLink = {
  id: string;
  type: ProfileLinkType;
  label: string;
  url: string;
  description?: string | undefined;
  position: number;
  visibility: Visibility;
};

/** Informations modifiables d'un profil (backend : UpdateProfileRequest, remplacement complet). */
export type ProfileDetails = {
  firstName: string;
  lastName: string;
  jobTitle?: string | undefined;
  companyName?: string | undefined;
  industry?: string | undefined;
  bio?: string | undefined;
  phone?: string | undefined;
  whatsapp?: string | undefined;
  professionalEmail?: string | undefined;
  website?: string | undefined;
  addressLine?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  contactVisibility?: ContactVisibility | undefined;
};

/** Profil professionnel complet (backend : profiles.web.ProfileResponse). */
export type Profile = ProfileDetails & {
  id: string;
  slug?: string | undefined;
  status: ProfileStatus;
  organizationId?: string | undefined;
  organizationOwned: boolean;
  photo?: Media | undefined;
  socialLinks: SocialLink[];
  links: ProfileLink[];
  documents: Media[];
  createdAt: string;
  updatedAt: string;
};

/** Profil résumé, pour les listes (backend : profiles.web.ProfileSummaryResponse). */
export type ProfileSummary = {
  id: string;
  slug?: string | undefined;
  status: ProfileStatus;
  organizationId?: string | undefined;
  organizationOwned: boolean;
  firstName: string;
  lastName: string;
  jobTitle?: string | undefined;
  companyName?: string | undefined;
  photoUrl?: string | undefined;
  createdAt: string;
};

export type ProfileLinkInput = {
  type: ProfileLinkType;
  label: string;
  url: string;
  description?: string | undefined;
  position?: number | undefined;
  visibility?: Visibility | undefined;
};

/** Disponibilité d'un identifiant de profil (backend : SlugAvailabilityResponse). */
export type SlugAvailability = IdentifierAvailability & { slug: string };
