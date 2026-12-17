import type { CardPreviewData } from '@/features/cards/components/CardPreviewContent';
import type { SocialPlatform } from '@/types/profile';
import type { PublicCard } from '@/types/public-card';

/** Données d'affichage à partir de la réponse publique (déjà limitée aux informations publiques). */
export function publicCardToPreview(card: PublicCard): CardPreviewData {
  const { profile } = card;
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    jobTitle: profile.jobTitle,
    companyName: profile.companyName,
    headline: card.headline,
    bio: profile.bio,
    photoUrl: profile.photoUrl,
    phone: profile.phone,
    whatsapp: profile.whatsapp,
    professionalEmail: profile.email,
    website: profile.website,
    addressLine: profile.address?.line,
    city: profile.address?.city,
    countryCode: profile.address?.countryCode,
    // Le serveur n'envoie que ce qui est public : tout ce qui est présent s'affiche.
    contactVisibility: {
      phone: 'PUBLIC',
      whatsapp: 'PUBLIC',
      email: 'PUBLIC',
      website: 'PUBLIC',
      address: 'PUBLIC',
    },
    socialLinks: profile.socialLinks.map((link) => ({
      platform: link.platform as SocialPlatform,
      url: link.url,
      visibility: 'PUBLIC',
    })),
    links: profile.links.map((link, index) => ({
      id: `${index}-${link.url}`,
      type: link.type === 'PORTFOLIO' ? 'PORTFOLIO' : 'LINK',
      label: link.label,
      url: link.url,
      description: link.description,
      visibility: 'PUBLIC',
    })),
    documents: profile.documents.map((document, index) => ({
      id: `${index}-${document.url}`,
      title: document.title,
      filename: document.title ?? 'Document',
      url: document.url,
      visibility: 'PUBLIC',
    })),
  };
}
