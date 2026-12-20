import { DEFAULT_DESIGN, DEFAULT_TEMPLATE_KEY } from '@/features/design/default-design';
import type { DesignTemplate } from '@/types/design';

/** Modèles de la démonstration : les deux modèles installés par le backend (migration V7). */
export const demoTemplates: Omit<DesignTemplate, 'accessible'>[] = [
  {
    key: DEFAULT_TEMPLATE_KEY,
    name: 'Classique',
    description: 'Sobre et lumineux, idéal pour tous les métiers.',
    category: 'Essentiels',
    tier: 'FREE',
    displayOrder: 10,
    latestVersion: 1,
    design: DEFAULT_DESIGN,
  },
  {
    key: 'kayconnect-nuit',
    name: 'Nuit',
    description: 'Thème sombre élégant avec dégradé et accents dorés.',
    category: 'Premium',
    tier: 'PREMIUM',
    displayOrder: 20,
    latestVersion: 1,
    design: {
      theme: 'DARK',
      colors: {
        primary: '#F5B942',
        secondary: '#7DD3FC',
        background: '#0B1120',
        surface: '#111827',
        text: '#F9FAFB',
        mutedText: '#9CA3AF',
      },
      typography: { headingFont: 'MONTSERRAT', bodyFont: 'INTER', scale: 'MEDIUM' },
      background: {
        type: 'GRADIENT',
        gradientFrom: '#0B1120',
        gradientTo: '#1E293B',
        gradientAngle: 160,
      },
      buttons: { shape: 'PILL', style: 'OUTLINE' },
      layout: 'CENTERED',
      sections: [
        { type: 'CONTACT_ACTIONS', visible: true },
        { type: 'SOCIAL_LINKS', visible: true },
        { type: 'BIO', visible: true },
        { type: 'PORTFOLIO', visible: true },
        { type: 'LINKS', visible: true },
        { type: 'DOCUMENTS', visible: false },
      ],
    },
  },
];
