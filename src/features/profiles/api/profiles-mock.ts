import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import {
  allDemoProfiles,
  demoAccount,
  demoDelay,
  demoNow,
  findAccessibleProfile,
  saveDemoStore,
} from '@/mocks/demo-store';
import { checkIdentifier, suggestIdentifier } from '@/lib/public-identifier';
import { ApiError } from '@/services/api/api-error';
import type { Media, Profile, ProfileLink } from '@/types/profile';
import {
  DOCUMENT_MAX_BYTES,
  DOCUMENT_TYPES,
  MAX_DOCUMENTS,
  MAX_SOCIAL_LINKS,
  PHOTO_MAX_BYTES,
  PHOTO_TYPES,
  type ProfilesService,
} from './profiles-service';

/** Profils de DÉMONSTRATION : modifiables, conservés dans le navigateur. */
function account() {
  const accountId = currentDemoAccountId();
  if (!accountId)
    throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
  return demoAccount(accountId);
}

function findProfile(profileId: string): Profile {
  account();
  const profile = findAccessibleProfile(currentDemoAccountId() ?? '', profileId);
  if (!profile) throw new ApiError('Profil introuvable.', { status: 404, code: 'NOT_FOUND' });
  return profile;
}

function touch(profile: Profile) {
  profile.updatedAt = demoNow();
  saveDemoStore();
  return structuredClone(profile);
}

const rule = (code: string, message: string, status = 422) =>
  new ApiError(message, { status, code });

const slugTaken = (slug: string, exceptProfileId?: string) =>
  allDemoProfiles().some((profile) => profile.slug === slug && profile.id !== exceptProfileId);

/** Comme le backend : identifiant tiré du nom, suffixe aléatoire en cas de collision ou de mot réservé. */
function generateSlug(firstName: string, lastName: string) {
  const base = suggestIdentifier(`${firstName} ${lastName}`) || 'profil';
  const withSuffix = () => `${base.slice(0, 56)}-${Math.random().toString(36).slice(2, 6)}`;
  let candidate = checkIdentifier(base) ? withSuffix() : base;
  while (slugTaken(candidate)) candidate = withSuffix();
  return candidate;
}

/** Photo conservée en data URL si elle est petite (rechargement), sinon en URL temporaire. */
function readAsUrl(file: File): Promise<string> {
  if (file.size > 1024 * 1024) return Promise.resolve(URL.createObjectURL(file));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(rule('UPLOAD_FAILED', 'Le fichier n’a pas pu être lu.'));
    reader.readAsDataURL(file);
  });
}

function media(file: File, url: string, title?: string, visibility?: Media['visibility']): Media {
  return {
    id: crypto.randomUUID(),
    title,
    filename: file.name,
    contentType: file.type,
    sizeBytes: file.size,
    visibility,
    url,
    createdAt: demoNow(),
  };
}

export const profilesMock: ProfilesService = {
  async list() {
    await demoDelay(200);
    const content = account().profiles.map((profile) => ({
      id: profile.id,
      slug: profile.slug,
      status: profile.status,
      organizationId: profile.organizationId,
      organizationOwned: profile.organizationOwned,
      firstName: profile.firstName,
      lastName: profile.lastName,
      jobTitle: profile.jobTitle,
      companyName: profile.companyName,
      photoUrl: profile.photo?.url,
      createdAt: profile.createdAt,
    }));
    return { content, page: 0, size: 100, totalElements: content.length, totalPages: 1 };
  },

  async get(profileId) {
    await demoDelay(200);
    return structuredClone(findProfile(profileId));
  },

  async create(details) {
    await demoDelay();
    const now = demoNow();
    const profile: Profile = {
      ...details,
      id: crypto.randomUUID(),
      slug: generateSlug(details.firstName, details.lastName),
      status: 'ACTIVE',
      organizationOwned: false,
      socialLinks: [],
      links: [],
      documents: [],
      createdAt: now,
      updatedAt: now,
    };
    account().profiles.push(profile);
    return touch(profile);
  },

  async update(profileId, details) {
    await demoDelay();
    const profile = findProfile(profileId);
    // Remplacement complet, comme le backend : les champs absents sont effacés.
    const kept = {
      id: profile.id,
      slug: profile.slug,
      status: profile.status,
      organizationId: profile.organizationId,
      organizationOwned: profile.organizationOwned,
      photo: profile.photo,
      socialLinks: profile.socialLinks,
      links: profile.links,
      documents: profile.documents,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };
    const index = account().profiles.indexOf(profile);
    const next: Profile = { ...details, ...kept };
    account().profiles[index] = next;
    return touch(next);
  },

  async checkSlug(slug) {
    await demoDelay(250);
    const problem = checkIdentifier(slug);
    if (problem) return { slug, available: false, reason: problem.reason };
    return slugTaken(slug)
      ? { slug, available: false, reason: 'TAKEN' }
      : { slug, available: true };
  },

  async changeSlug(profileId, slug) {
    await demoDelay();
    const profile = findProfile(profileId);
    if (slug === profile.slug) return structuredClone(profile);
    const problem = checkIdentifier(slug);
    if (problem?.reason === 'RESERVED') throw rule('SLUG_RESERVED', 'Cet identifiant est réservé.');
    if (problem) throw rule('SLUG_INVALID', 'Identifiant invalide.');
    if (slugTaken(slug, profileId)) {
      throw rule('SLUG_ALREADY_USED', 'Cet identifiant de profil est déjà utilisé.', 409);
    }
    profile.slug = slug;
    return touch(profile);
  },

  async setActive(profileId, active) {
    await demoDelay();
    const profile = findProfile(profileId);
    profile.status = active ? 'ACTIVE' : 'INACTIVE';
    return touch(profile);
  },

  async setSocialLinks(profileId, links) {
    await demoDelay();
    if (links.length > MAX_SOCIAL_LINKS) {
      throw rule(
        'TOO_MANY_SOCIAL_LINKS',
        `Vous pouvez ajouter ${MAX_SOCIAL_LINKS} réseaux au maximum.`,
      );
    }
    const profile = findProfile(profileId);
    profile.socialLinks = links.map((link) => ({
      ...link,
      visibility: link.visibility ?? 'PUBLIC',
    }));
    return touch(profile).socialLinks;
  },

  async addLink(profileId, input) {
    await demoDelay();
    const profile = findProfile(profileId);
    const link: ProfileLink = {
      id: crypto.randomUUID(),
      type: input.type,
      label: input.label,
      url: input.url,
      description: input.description,
      position: input.position ?? profile.links.length,
      visibility: input.visibility ?? 'PUBLIC',
    };
    profile.links.push(link);
    touch(profile);
    return structuredClone(link);
  },

  async updateLink(profileId, linkId, input) {
    await demoDelay();
    const profile = findProfile(profileId);
    const link = profile.links.find((item) => item.id === linkId);
    if (!link) throw rule('NOT_FOUND', 'Lien introuvable.', 404);
    Object.assign(link, {
      ...input,
      visibility: input.visibility ?? 'PUBLIC',
      position: input.position ?? link.position,
    });
    touch(profile);
    return structuredClone(link);
  },

  async deleteLink(profileId, linkId) {
    await demoDelay();
    const profile = findProfile(profileId);
    profile.links = profile.links.filter((item) => item.id !== linkId);
    touch(profile);
  },

  async uploadPhoto(profileId, file) {
    await demoDelay();
    if (!PHOTO_TYPES.includes(file.type))
      throw rule('UNSUPPORTED_MEDIA', 'Formats acceptés : JPEG, PNG ou WebP.', 415);
    if (file.size > PHOTO_MAX_BYTES)
      throw rule('FILE_TOO_LARGE', 'La photo ne doit pas dépasser 5 Mo.', 413);
    const profile = findProfile(profileId);
    profile.photo = media(file, await readAsUrl(file));
    touch(profile);
    return structuredClone(profile.photo);
  },

  async deletePhoto(profileId) {
    await demoDelay();
    const profile = findProfile(profileId);
    profile.photo = undefined;
    touch(profile);
  },

  async uploadDocument(profileId, file, title, visibility) {
    await demoDelay();
    if (!DOCUMENT_TYPES.includes(file.type))
      throw rule('UNSUPPORTED_MEDIA', 'Seuls les documents PDF sont acceptés.', 415);
    if (file.size > DOCUMENT_MAX_BYTES)
      throw rule('FILE_TOO_LARGE', 'Le document ne doit pas dépasser 10 Mo.', 413);
    const profile = findProfile(profileId);
    if (profile.documents.length >= MAX_DOCUMENTS) {
      throw rule(
        'DOCUMENT_QUOTA_EXCEEDED',
        `Vous pouvez ajouter ${MAX_DOCUMENTS} documents au maximum.`,
      );
    }
    // Démonstration : le document reste disponible jusqu'au rechargement de la page.
    const document = media(file, URL.createObjectURL(file), title, visibility);
    profile.documents.push(document);
    touch(profile);
    return structuredClone(document);
  },

  async deleteDocument(profileId, documentId) {
    await demoDelay();
    const profile = findProfile(profileId);
    profile.documents = profile.documents.filter((item) => item.id !== documentId);
    touch(profile);
  },
};
