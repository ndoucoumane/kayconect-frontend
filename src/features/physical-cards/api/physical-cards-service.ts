import type { Page } from '@/types/common';
import type {
  CardOrder,
  CardOrderInput,
  ChipModel,
  IncludedCard,
  IncludedCardOrderInput,
  NfcChip,
  NfcSession,
  PhysicalCard,
} from '@/types/physical-card';

/** Cartes physiques (commandes, exemplaires) et puces NFC du compte connecté. */
export type PhysicalCardsService = {
  /** Réglée d'avance : réserve les supports et renvoie les consignes de règlement (7 jours). */
  placeOrder(input: CardOrderInput): Promise<CardOrder>;
  orders(): Promise<Page<CardOrder>>;
  order(orderId: string): Promise<CardOrder>;
  /** Seule une commande non réglée s'annule ; les supports réservés sont rendus au stock. */
  cancelOrder(orderId: string): Promise<CardOrder>;
  /** Cartes offertes par le paiement d'une offre (Basic, Pro, Elite), pas encore commandées. */
  includedCards(): Promise<IncludedCard[]>;
  /** Commande gratuite d'une carte incluse : réglée aussitôt, elle part en fabrication. */
  placeIncludedOrder(grantId: string, input: IncludedCardOrderInput): Promise<CardOrder>;
  physicalCards(): Promise<Page<PhysicalCard>>;
  chips(): Promise<Page<NfcChip>>;
  /** Nouvelle puce pour une carte numérique (puce autonome, ou celle d'une carte physique NFC). */
  openNfcSession(target: {
    digitalCardId: string;
    physicalCardId?: string | undefined;
  }): Promise<NfcSession>;
  confirmNfcSession(
    session: Pick<NfcSession, 'id' | 'token'>,
    chip: { uid: string; model: ChipModel },
  ): Promise<NfcChip>;
  /** Perte, vol ou dommage. */
  deactivateChip(chipId: string, reason?: string): Promise<NfcChip>;
};
