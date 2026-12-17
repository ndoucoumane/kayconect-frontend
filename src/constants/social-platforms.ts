import type { SocialPlatform } from '@/types/profile';
import type { SocialNetwork } from '@/types/social';

/**
 * Réseaux proposés dans l'éditeur (ordre d'affichage), avec les domaines acceptés par le backend
 * (profiles.domain.SocialPlatform).
 */
export const editableSocialPlatforms: {
  platform: SocialPlatform;
  label: string;
  icon: SocialNetwork;
  domains: string[];
  placeholder: string;
}[] = [
  {
    platform: 'LINKEDIN',
    label: 'LinkedIn',
    icon: 'linkedin',
    domains: ['linkedin.com'],
    placeholder: 'https://www.linkedin.com/in/votre-nom',
  },
  {
    platform: 'FACEBOOK',
    label: 'Facebook',
    icon: 'facebook',
    domains: ['facebook.com', 'fb.com'],
    placeholder: 'https://www.facebook.com/votre-page',
  },
  {
    platform: 'INSTAGRAM',
    label: 'Instagram',
    icon: 'instagram',
    domains: ['instagram.com'],
    placeholder: 'https://www.instagram.com/votre-compte',
  },
  {
    platform: 'X',
    label: 'X',
    icon: 'x',
    domains: ['x.com', 'twitter.com'],
    placeholder: 'https://x.com/votre-compte',
  },
  {
    platform: 'TIKTOK',
    label: 'TikTok',
    icon: 'tiktok',
    domains: ['tiktok.com'],
    placeholder: 'https://www.tiktok.com/@votre-compte',
  },
  {
    platform: 'YOUTUBE',
    label: 'YouTube',
    icon: 'youtube',
    domains: ['youtube.com', 'youtu.be'],
    placeholder: 'https://www.youtube.com/@votre-chaine',
  },
];

/** Vrai si l'URL appartient à l'un des domaines (sous-domaines compris). */
export function matchesDomain(url: string, domains: string[]): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}
