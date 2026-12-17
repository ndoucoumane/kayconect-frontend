import type { QrCode, QrFormat, QrSettings } from '@/types/qr';

export type QrService = {
  get(cardId: string): Promise<QrCode>;
  /** Régénère le rendu (couleurs, correction, marge) ; l'URL encodée ne change jamais. */
  update(cardId: string, settings: QrSettings): Promise<QrCode>;
  /** Fichier du QR Code. `size` : côté du PNG en pixels. */
  download(
    cardId: string,
    format: QrFormat,
    size?: number,
  ): Promise<{ blob: Blob; filename: string }>;
  /** Vrai si le QR Code est produit par le navigateur (démonstration) et non par le serveur. */
  readonly generatedInBrowser: boolean;
};
