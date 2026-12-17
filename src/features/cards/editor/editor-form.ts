import { z } from 'zod';
import { editableSocialPlatforms } from '@/constants/social-platforms';
import { cardFormSchema } from '@/schemas/card';
import { profileFormSchema, type ProfileFormInput } from '@/schemas/profile';
import type { Card } from '@/types/card';
import type { Profile, ProfileDetails, SocialLink } from '@/types/profile';
import type { CardPreviewData } from '../components/CardPreviewContent';

/** Formulaire de l'éditeur : présentation de la carte + profil professionnel + alias. */
export const cardEditorSchema = profileFormSchema.extend({
  ...cardFormSchema.shape,
  alias: z.string().trim().toLowerCase(),
  /** Identifiant public du profil (nom de la fiche contact) ; obligatoire côté backend. */
  slug: z.string().trim().toLowerCase(),
});
export type CardEditorInput = z.input<typeof cardEditorSchema>;
export type CardEditorValues = z.output<typeof cardEditorSchema>;

const text = (value: string | undefined) => value ?? '';

/** Valeurs initiales du formulaire à partir des données du serveur. */
export function toEditorValues(card: Card, profile: Profile): CardEditorInput {
  const visibility = profile.contactVisibility ?? {};
  return {
    label: card.label,
    headline: text(card.headline),
    alias: text(card.alias),
    slug: text(profile.slug),
    firstName: profile.firstName,
    lastName: profile.lastName,
    jobTitle: text(profile.jobTitle),
    companyName: text(profile.companyName),
    industry: text(profile.industry),
    bio: text(profile.bio),
    phone: text(profile.phone),
    whatsapp: text(profile.whatsapp),
    professionalEmail: text(profile.professionalEmail),
    website: text(profile.website),
    addressLine: text(profile.addressLine),
    city: text(profile.city),
    countryCode: text(profile.countryCode),
    contactVisibility: {
      phone: visibility.phone ?? 'PUBLIC',
      whatsapp: visibility.whatsapp ?? 'PUBLIC',
      email: visibility.email ?? 'PUBLIC',
      website: visibility.website ?? 'PUBLIC',
      address: visibility.address ?? 'PRIVATE',
    },
    socialLinks: editableSocialPlatforms.map(({ platform }) => {
      const existing = profile.socialLinks.find((link) => link.platform === platform);
      return { platform, url: existing?.url ?? '', visibility: existing?.visibility ?? 'PUBLIC' };
    }),
  } satisfies ProfileFormInput & { label: string; headline: string; alias: string; slug: string };
}

const orUndefined = (value: string) => (value === '' ? undefined : value);

/** Informations du profil à envoyer (remplacement complet : champ vide = effacé). */
export function toProfileDetails(values: CardEditorValues, profile: Profile): ProfileDetails {
  return {
    firstName: values.firstName,
    lastName: values.lastName,
    jobTitle: orUndefined(values.jobTitle),
    companyName: orUndefined(values.companyName),
    industry: orUndefined(values.industry),
    bio: orUndefined(values.bio),
    phone: orUndefined(values.phone),
    whatsapp: orUndefined(values.whatsapp),
    professionalEmail: orUndefined(values.professionalEmail),
    website: orUndefined(values.website),
    addressLine: orUndefined(values.addressLine),
    city: orUndefined(values.city),
    countryCode: orUndefined(values.countryCode),
    contactVisibility: values.contactVisibility,
    // L'éditeur ne gère pas le rattachement à une organisation : on le conserve tel quel.
    ...(profile.organizationId ? { organizationId: profile.organizationId } : {}),
  } as ProfileDetails;
}

/**
 * Liste complète des réseaux à envoyer : ceux de l'éditeur (renseignés) puis ceux qu'il n'affiche pas
 * (GitHub, Behance, autres), conservés pour ne pas les effacer.
 */
export function toSocialLinks(values: CardEditorValues, profile: Profile): SocialLink[] {
  const editable = new Set(editableSocialPlatforms.map((item) => item.platform));
  const edited = values.socialLinks.filter((link) => link.url !== '');
  const preserved = profile.socialLinks.filter((link) => !editable.has(link.platform));
  return [...edited, ...preserved];
}

/** Données de l'aperçu en direct, à partir des valeurs en cours de saisie. */
export function toPreviewData(values: Partial<CardEditorInput>, profile: Profile): CardPreviewData {
  return {
    firstName: values.firstName ?? '',
    lastName: values.lastName ?? '',
    jobTitle: values.jobTitle,
    companyName: values.companyName,
    headline: values.headline,
    bio: values.bio,
    photoUrl: profile.photo?.url,
    phone: values.phone?.replace(/[\s.-]/g, ''),
    whatsapp: values.whatsapp?.replace(/[\s.-]/g, ''),
    professionalEmail: values.professionalEmail,
    website: values.website,
    addressLine: values.addressLine,
    city: values.city,
    countryCode: values.countryCode,
    contactVisibility: values.contactVisibility,
    socialLinks: values.socialLinks as SocialLink[] | undefined,
    links: profile.links,
    documents: profile.documents,
  };
}
