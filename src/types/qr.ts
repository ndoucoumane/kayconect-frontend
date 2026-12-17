/** Niveau de correction d'erreur (backend : sharing.domain.ErrorCorrection). */
export type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export type QrSettings = {
  errorCorrection: ErrorCorrection;
  /** Marge en modules (1 à 10, 4 recommandé). */
  margin: number;
  foregroundColor: string;
  backgroundColor: string;
};

/** QR Code d'une carte (backend : sharing.web.QrCodeResponse). */
export type QrCode = QrSettings & {
  cardId: string;
  /** Contenu encodé : URL permanente de la carte (jamais de coordonnées). */
  encodedUrl: string;
  /** Incrémentée à chaque régénération du rendu. */
  renderVersion: number;
  regeneratedAt?: string | undefined;
};

export type QrFormat = 'png' | 'svg';

/** Côté du PNG en pixels (backend : 256 à 2048). */
export const QR_PNG_MIN_SIZE = 256;
export const QR_PNG_MAX_SIZE = 2048;
export const DEFAULT_QR_SETTINGS: QrSettings = {
  errorCorrection: 'H',
  margin: 4,
  foregroundColor: '#000000',
  backgroundColor: '#FFFFFF',
};
