/** Compteurs d'une carte, robots et doublons exclus (backend : analytics.web.TotalsResponse). */
export type AnalyticsTotals = {
  scans: number;
  qrScans: number;
  nfcScans: number;
  linkVisits: number;
  views: number;
  phoneClicks: number;
  whatsappClicks: number;
  emailClicks: number;
  websiteClicks: number;
  vcardDownloads: number;
  shares: number;
  /** Appels, WhatsApp, emails, site et vCard. */
  clicks: number;
  clickThroughRate?: number | undefined;
  uniqueScanVisitors: number;
  uniqueViewVisitors: number;
};

export type AnalyticsPoint = { period: string; totals: AnalyticsTotals };

/** Indicateurs d'une carte sur une période (backend : analytics.web.CardAnalyticsResponse). */
export type CardAnalytics = {
  cardId: string;
  from: string;
  to: string;
  granularity: 'DAY' | 'MONTH';
  totals: AnalyticsTotals;
  excludedBots: number;
  excludedDuplicates: number;
  countries: Record<string, number>;
  series: AnalyticsPoint[];
};

/** Scans d'une carte par source, robots et doublons exclus (backend : ScanStatisticsResponse). */
export type ScanStatistics = {
  cardId: string;
  from: string;
  to: string;
  totalScans: number;
  qrScans: number;
  nfcScans: number;
  linkVisits: number;
  uniqueDailyVisitors: number;
  excludedBots: number;
  excludedDuplicates: number;
  lastScanAt?: string | undefined;
  daily: {
    date: string;
    scans: number;
    qr: number;
    nfc: number;
    link: number;
    uniqueVisitors: number;
  }[];
};

export type DateRange = { from: string; to: string };
