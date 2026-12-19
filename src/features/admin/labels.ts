import type { BadgeTone } from '@/components/ui/Badge';
import type { NotificationStatus, PlatformRole, StockMovementKind } from '@/types/admin';
import type { Account, AccountStatus } from '@/types/auth';
import type { OrganizationStatus } from '@/types/organization';
import type { PaymentStatus, SubscriptionStatus } from '@/types/subscription';

type Meta = { label: string; tone: BadgeTone };

/** Accès au back office : le backend revérifie le rôle sur chaque route /platform. */
export const isPlatformAdmin = (account: Account | null) => account?.platformRole === 'SUPER_ADMIN';

export const accountStatusMeta: Record<AccountStatus, Meta> = {
  PENDING_VERIFICATION: { label: 'Email à confirmer', tone: 'warning' },
  ACTIVE: { label: 'Actif', tone: 'success' },
  SUSPENDED: { label: 'Suspendu', tone: 'danger' },
  DEACTIVATED: { label: 'Désactivé', tone: 'muted' },
};

export const platformRoleLabels: Record<PlatformRole, string> = {
  NONE: 'Utilisateur',
  SUPER_ADMIN: 'Administrateur',
};

export const organizationStatusMeta: Record<OrganizationStatus, Meta> = {
  ACTIVE: { label: 'Active', tone: 'success' },
  SUSPENDED: { label: 'Suspendue', tone: 'danger' },
  ARCHIVED: { label: 'Archivée', tone: 'muted' },
};

export const subscriptionStatusMeta: Record<SubscriptionStatus, Meta> = {
  ACTIVE: { label: 'Actif', tone: 'success' },
  PAST_DUE: { label: 'Impayé (délai de grâce)', tone: 'warning' },
  EXPIRED: { label: 'Expiré', tone: 'muted' },
};

export const paymentStatusMeta: Record<PaymentStatus, Meta> = {
  PENDING: { label: 'En attente', tone: 'warning' },
  PAID: { label: 'Réglé', tone: 'success' },
  CANCELED: { label: 'Annulé', tone: 'muted' },
  EXPIRED: { label: 'Expiré', tone: 'muted' },
  REFUNDED: { label: 'Remboursé', tone: 'neutral' },
};

export const notificationStatusMeta: Record<NotificationStatus, Meta> = {
  PENDING: { label: 'En cours d’envoi', tone: 'brand' },
  SENT: { label: 'Envoyé', tone: 'success' },
  ABANDONED: { label: 'Échec', tone: 'danger' },
};

export const stockMovementLabels: Record<StockMovementKind, string> = {
  RESTOCK: 'Entrée en stock',
  ADJUSTMENT: 'Correction d’inventaire',
  RESERVATION: 'Réservé par une commande',
  RELEASE: 'Rendu par une commande',
};

export const billingPeriodLabels = { MONTHLY: 'Mensuel', YEARLY: 'Annuel' } as const;
