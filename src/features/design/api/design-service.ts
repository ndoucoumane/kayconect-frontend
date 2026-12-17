import type { CardDesign, CardDesignInput, DesignTemplate } from '@/types/design';

export type DesignService = {
  /** Modèles publiés, avec leur configuration et l'accès selon l'offre. */
  listTemplates(): Promise<DesignTemplate[]>;
  getCardDesign(cardId: string): Promise<CardDesign>;
  /** Choisit un modèle et l'applique avec ses personnalisations (refusé si illisible ou premium non inclus). */
  saveCardDesign(cardId: string, input: CardDesignInput): Promise<CardDesign>;
  /** Revient au modèle par défaut, sans personnalisation. */
  resetCardDesign(cardId: string): Promise<CardDesign>;
};
