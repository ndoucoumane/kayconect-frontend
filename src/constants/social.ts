import type { SocialNetwork } from '@/types/social';

export type SocialLink = { network: SocialNetwork; url: string };

export const socialNetworkLabels: Record<SocialNetwork, string> = {
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
  instagram: 'Instagram',
  x: 'X',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  whatsapp: 'WhatsApp',
};

/** Comptes officiels KayConnect affichés dans le pied de page et la page Contact. */
export const socialLinks: SocialLink[] = [
  { network: 'linkedin', url: 'https://www.linkedin.com/in/mor-ndao-a59a43175/' },
];
