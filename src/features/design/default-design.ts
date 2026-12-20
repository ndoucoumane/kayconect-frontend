import type { DesignConfig } from '@/types/design';

/**
 * Configuration du modèle par défaut « Classique » (kayconnect-classic, version 1), identique à celle
 * installée par le backend (migration V7). Sert d'apparence tant qu'aucun design n'est chargé ou choisi.
 */
export const DEFAULT_TEMPLATE_KEY = 'kayconnect-classic';

export const DEFAULT_DESIGN: DesignConfig = {
  theme: 'LIGHT',
  colors: {
    primary: '#0A66C2',
    secondary: '#00A19A',
    background: '#F5F7FA',
    surface: '#FFFFFF',
    text: '#1F2933',
    mutedText: '#52606D',
  },
  typography: { headingFont: 'INTER', bodyFont: 'INTER', scale: 'MEDIUM' },
  background: { type: 'SOLID', color: '#F5F7FA' },
  buttons: { shape: 'ROUNDED', style: 'FILLED' },
  layout: 'CLASSIC',
  sections: [
    { type: 'CONTACT_ACTIONS', visible: true },
    { type: 'BIO', visible: true },
    { type: 'SOCIAL_LINKS', visible: true },
    { type: 'LINKS', visible: true },
    { type: 'PORTFOLIO', visible: true },
    { type: 'DOCUMENTS', visible: true },
  ],
};
