/** Backend : profiles.domain.ProfileStatus (INACTIVE = désactivé par son propriétaire, non exposé). */
export type ProfileStatus = 'ACTIVE' | 'INACTIVE';

/** Fichier d'un profil (backend : profiles.web.MediaResponse). `url` est temporaire (pré-signée). */
export type Media = {
  id: string;
  title?: string | undefined;
  filename: string;
  contentType: string;
  sizeBytes: number;
  url: string;
  createdAt: string;
};

/** Profil professionnel (backend : profiles.web.ProfileResponse) — champs utilisés par le frontend. */
export type Profile = {
  id: string;
  slug?: string | undefined;
  status: ProfileStatus;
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
  city?: string | undefined;
  countryCode?: string | undefined;
  photo?: Media | undefined;
  createdAt: string;
  updatedAt: string;
};
