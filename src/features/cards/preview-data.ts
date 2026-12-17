import type { Card } from '@/types/card';
import type { Profile } from '@/types/profile';
import type { CardPreviewData } from './components/CardPreviewContent';

/** Données d'affichage d'une carte à partir de son profil enregistré. */
export function profileToPreviewData(profile: Profile, card?: Card): CardPreviewData {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    jobTitle: profile.jobTitle,
    companyName: profile.companyName,
    headline: card?.headline,
    bio: profile.bio,
    photoUrl: profile.photo?.url,
    phone: profile.phone,
    whatsapp: profile.whatsapp,
    professionalEmail: profile.professionalEmail,
    website: profile.website,
    addressLine: profile.addressLine,
    city: profile.city,
    countryCode: profile.countryCode,
    contactVisibility: profile.contactVisibility,
    socialLinks: profile.socialLinks,
    links: profile.links,
    documents: profile.documents,
  };
}
