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

/**
 * Comptes officiels KayConect affichés dans le footer.
 * Vide tant que les URL réelles ne sont pas communiquées : aucun lien factice n'est affiché.
 */
export const socialLinks: SocialLink[] = [];
