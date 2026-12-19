import {
  Building2,
  ChartColumn,
  Gem,
  IdCard,
  LayoutDashboard,
  Nfc,
  Settings,
  ShieldCheck,
  SquarePlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { routes } from '@/constants/routes';

export type AppNavItem = { label: string; to: string; icon: LucideIcon; end?: boolean };

/** Navigation de l'espace connecté (barre latérale). */
export const appNavigation: AppNavItem[] = [
  { label: 'Vue d’ensemble', to: routes.app, icon: LayoutDashboard, end: true },
  { label: 'Mes cartes', to: routes.appCards, icon: IdCard, end: true },
  { label: 'Créer une carte', to: routes.appNewCard, icon: SquarePlus },
  { label: 'Contacts', to: routes.appContacts, icon: Users },
  { label: 'Statistiques', to: routes.appStatistics, icon: ChartColumn },
  { label: 'Cartes physiques', to: routes.appPhysicalCards, icon: Nfc },
  { label: 'Entreprise', to: routes.appOrganizations, icon: Building2 },
  { label: 'Abonnement', to: routes.appSubscription, icon: Gem },
  { label: 'Paramètres', to: routes.appSettings, icon: Settings },
];

/** Entrée réservée aux administrateurs de la plateforme. */
export const adminNavItem: AppNavItem = {
  label: 'Administration',
  to: routes.admin,
  icon: ShieldCheck,
};
