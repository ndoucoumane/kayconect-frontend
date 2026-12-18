import type { BadgeTone } from '@/components/ui/Badge';
import type { CardProduct } from '@/types/pricing';
import type { CardOrderStatus, Fulfillment, NfcChip, PhysicalCard } from '@/types/physical-card';

export const orderStatusMeta: Record<CardOrderStatus, { label: string; tone: BadgeTone }> = {
  PENDING_PAYMENT: { label: 'En attente de règlement', tone: 'warning' },
  PAID: { label: 'Réglée', tone: 'brand' },
  IN_PRODUCTION: { label: 'En fabrication', tone: 'brand' },
  SHIPPED: { label: 'Expédiée', tone: 'brand' },
  READY_FOR_PICKUP: { label: 'Prête à retirer', tone: 'success' },
  DELIVERED: { label: 'Livrée', tone: 'success' },
  CANCELED: { label: 'Annulée', tone: 'muted' },
  EXPIRED: { label: 'Expirée', tone: 'muted' },
  REFUNDED: { label: 'Remboursée', tone: 'neutral' },
};

export const fulfillmentLabels: Record<Fulfillment, string> = {
  DELIVERY: 'Livraison',
  PICKUP: 'Retrait gratuit',
};

export const materialLabels: Record<CardProduct['material'], string> = {
  PVC: 'PVC',
  PREMIUM: 'Premium',
  METAL: 'Métal',
};

export const technologyLabels: Record<CardProduct['technology'], string> = {
  QR_ONLY: 'QR Code',
  NFC: 'NFC + QR Code',
};

export const physicalCardStatusMeta: Record<
  PhysicalCard['status'],
  { label: string; tone: BadgeTone }
> = {
  PENDING_DELIVERY: { label: 'En cours de livraison', tone: 'brand' },
  DELIVERED: { label: 'Reçue', tone: 'success' },
  CANCELED: { label: 'Annulée', tone: 'muted' },
};

export const chipStatusMeta: Record<NfcChip['status'], { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: 'Active', tone: 'success' },
  DEACTIVATED: { label: 'Désactivée', tone: 'muted' },
  REPLACED: { label: 'Remplacée', tone: 'neutral' },
};

/** Étapes du suivi, selon le mode de remise. */
export function orderSteps(fulfillment: Fulfillment): { status: CardOrderStatus; label: string }[] {
  return [
    { status: 'PENDING_PAYMENT', label: 'Commande passée' },
    { status: 'PAID', label: 'Règlement confirmé' },
    { status: 'IN_PRODUCTION', label: 'Fabrication' },
    fulfillment === 'DELIVERY'
      ? { status: 'SHIPPED', label: 'Expédiée' }
      : { status: 'READY_FOR_PICKUP', label: 'Prête à retirer' },
    { status: 'DELIVERED', label: fulfillment === 'DELIVERY' ? 'Livrée' : 'Retirée' },
  ];
}
