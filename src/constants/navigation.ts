import { homeAnchor, homeSections, routes } from './routes';

export type NavItem = { label: string; to: string };

export const mainNavigation: NavItem[] = [
  { label: 'Accueil', to: routes.home },
  { label: 'Fonctionnalités', to: homeAnchor(homeSections.features) },
  { label: 'Comment ça marche', to: homeAnchor(homeSections.howItWorks) },
  { label: 'Pour les entreprises', to: homeAnchor(homeSections.business) },
  { label: 'Tarifs', to: routes.pricing },
];

export const footerNavigation: { title: string; items: NavItem[] }[] = [
  {
    title: 'Plateforme',
    items: [
      { label: 'Fonctionnalités', to: homeAnchor(homeSections.features) },
      { label: 'Comment ça marche', to: homeAnchor(homeSections.howItWorks) },
      { label: 'Tarifs', to: routes.pricing },
      { label: 'Entreprises', to: homeAnchor(homeSections.business) },
    ],
  },
  {
    title: 'Ressources',
    items: [
      { label: 'FAQ', to: homeAnchor(homeSections.faq) },
      { label: 'Centre d’aide', to: routes.help },
      { label: 'Contact', to: routes.contact },
    ],
  },
  {
    title: 'Légal',
    items: [
      { label: 'Conditions générales', to: routes.terms },
      { label: 'Politique de confidentialité', to: routes.privacy },
      { label: 'Mentions légales', to: routes.legalNotice },
    ],
  },
];
