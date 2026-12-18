import type { CardAnalytics, DateRange, ScanStatistics } from '@/types/analytics';

export type AnalyticsService = {
  /** Indicateurs quotidiens d'une carte sur une période (jours inclus, AAAA-MM-JJ). */
  forCard(cardId: string, range: DateRange): Promise<CardAnalytics>;
  /** Scans par jour et par source (QR Code, NFC, lien). */
  scans(cardId: string, range: DateRange): Promise<ScanStatistics>;
};
