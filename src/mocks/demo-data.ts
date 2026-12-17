import { env } from '@/config/env';
import type { AnalyticsTotals, CardAnalytics } from '@/types/analytics';
import type { Card } from '@/types/card';
import type { Profile } from '@/types/profile';

/**
 * Données de DÉMONSTRATION (VITE_DATA_SOURCE=mock), rattachées au compte de démonstration.
 * Aucune n'est une donnée de production ; l'interface les signale comme telles.
 */
export const DEMO_ACCOUNT_ID = 'demo-account';

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

export const demoProfiles: Profile[] = [
  {
    id: 'demo-profile-main',
    slug: 'awa-diop',
    status: 'ACTIVE',
    firstName: 'Awa',
    lastName: 'Diop',
    jobTitle: 'Directrice commerciale',
    companyName: 'Sahel Conseil',
    industry: 'Conseil',
    bio: 'J’accompagne les PME d’Afrique de l’Ouest dans le développement de leur force de vente.',
    phone: '+221771234567',
    whatsapp: '+221771234567',
    professionalEmail: 'awa.diop@sahelconseil.sn',
    website: 'https://sahelconseil.sn',
    addressLine: 'Rue Carnot',
    city: 'Dakar',
    countryCode: 'SN',
    contactVisibility: {
      phone: 'PUBLIC',
      whatsapp: 'PUBLIC',
      email: 'PUBLIC',
      website: 'PUBLIC',
      address: 'PRIVATE',
    },
    organizationOwned: false,
    socialLinks: [
      { platform: 'LINKEDIN', url: 'https://www.linkedin.com/in/awa-diop', visibility: 'PUBLIC' },
      {
        platform: 'INSTAGRAM',
        url: 'https://www.instagram.com/sahelconseil',
        visibility: 'PUBLIC',
      },
    ],
    links: [
      {
        id: 'demo-link-rdv',
        type: 'LINK',
        label: 'Prendre rendez-vous',
        url: 'https://sahelconseil.sn/rendez-vous',
        description: 'Un premier échange de 30 minutes, sans engagement.',
        position: 0,
        visibility: 'PUBLIC',
      },
      {
        id: 'demo-link-etude',
        type: 'PORTFOLIO',
        label: 'Étude de cas : réseau de distribution',
        url: 'https://sahelconseil.sn/references/distribution',
        description: 'Structuration de la force de vente d’un distributeur régional.',
        position: 1,
        visibility: 'PUBLIC',
      },
    ],
    documents: [],
    createdAt: daysAgo(120),
    updatedAt: daysAgo(6),
  },
];

const card = (
  overrides: Partial<Card> & Pick<Card, 'id' | 'publicId' | 'label' | 'status'>,
): Card => ({
  profileId: 'demo-profile-main',
  permanentUrl: `${env.publicAppUrl}/cards/${overrides.publicId}`,
  primary: false,
  createdAt: daysAgo(90),
  updatedAt: daysAgo(10),
  ...overrides,
});

export const demoCards: Card[] = [
  card({
    id: 'demo-card-main',
    publicId: 'k7Qm2xPa',
    alias: 'awa-diop',
    aliasUrl: `${env.publicAppUrl}/c/awa-diop`,
    label: 'Carte principale',
    headline: 'Développement commercial des PME en Afrique de l’Ouest',
    status: 'ACTIVE',
    primary: true,
    publishedAt: daysAgo(84),
    createdAt: daysAgo(90),
    updatedAt: daysAgo(6),
  }),
  card({
    id: 'demo-card-salon',
    publicId: 'R4vN8sLe',
    label: 'Salon de l’entrepreneuriat',
    headline: 'Rencontres d’affaires · Dakar',
    status: 'DRAFT',
    createdAt: daysAgo(3),
    updatedAt: daysAgo(1),
  }),
  card({
    id: 'demo-card-nfc',
    publicId: 'Hb2Tz9Wc',
    label: 'Carte NFC du bureau',
    headline: 'Accueil clients · Sahel Conseil',
    status: 'SUSPENDED',
    publishedAt: daysAgo(70),
    suspendedAt: daysAgo(12),
  }),
  card({
    id: 'demo-card-old',
    publicId: 'Pw6Jd3Yu',
    label: 'Ancienne fonction',
    headline: 'Responsable grands comptes',
    status: 'ARCHIVED',
    publishedAt: daysAgo(300),
    archivedAt: daysAgo(95),
    createdAt: daysAgo(320),
  }),
];

/** Volume quotidien moyen de consultations par carte (0 = pas d'activité). */
const dailyBase: Record<string, number> = {
  'demo-card-main': 18,
  'demo-card-nfc': 4,
};

/** Bruit pseudo-aléatoire déterministe (identique à chaque rendu pour une même date). */
function noise(seed: string) {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return ((hash >>> 0) % 1000) / 1000;
}

const emptyTotals = (): AnalyticsTotals => ({
  scans: 0,
  qrScans: 0,
  nfcScans: 0,
  linkVisits: 0,
  views: 0,
  phoneClicks: 0,
  whatsappClicks: 0,
  emailClicks: 0,
  websiteClicks: 0,
  vcardDownloads: 0,
  shares: 0,
  clicks: 0,
  uniqueScanVisitors: 0,
  uniqueViewVisitors: 0,
});

function dayTotals(cardId: string, date: string): AnalyticsTotals {
  const base = dailyBase[cardId] ?? 0;
  const totals = emptyTotals();
  if (base === 0) return totals;
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  const weekday = day === 0 || day === 6 ? 0.45 : 1;
  const views = Math.round(base * weekday * (0.6 + noise(`${cardId}${date}v`) * 0.8));
  const share = (key: string, ratio: number) =>
    Math.round(views * ratio * (0.5 + noise(cardId + date + key)));

  totals.views = views;
  totals.qrScans = share('qr', 0.42);
  totals.nfcScans = cardId === 'demo-card-nfc' ? share('nfc', 0.5) : share('nfc', 0.08);
  totals.linkVisits = share('link', 0.28);
  // Chaque scan aboutit à une visite : les scans restent sous 90 % des visites.
  const rawScans = totals.qrScans + totals.nfcScans + totals.linkVisits;
  const cap = Math.floor(views * 0.9);
  if (rawScans > cap && rawScans > 0) {
    const ratio = cap / rawScans;
    totals.qrScans = Math.floor(totals.qrScans * ratio);
    totals.nfcScans = Math.floor(totals.nfcScans * ratio);
    totals.linkVisits = Math.floor(totals.linkVisits * ratio);
  }
  totals.scans = totals.qrScans + totals.nfcScans + totals.linkVisits;
  totals.phoneClicks = share('phone', 0.07);
  totals.whatsappClicks = share('wa', 0.12);
  totals.emailClicks = share('mail', 0.05);
  totals.websiteClicks = share('web', 0.06);
  totals.vcardDownloads = share('vcard', 0.16);
  totals.shares = share('share', 0.03);
  totals.clicks =
    totals.phoneClicks +
    totals.whatsappClicks +
    totals.emailClicks +
    totals.websiteClicks +
    totals.vcardDownloads;
  totals.uniqueViewVisitors = Math.round(views * 0.82);
  totals.uniqueScanVisitors = Math.round(totals.scans * 0.86);
  return totals;
}

function addTotals(a: AnalyticsTotals, b: AnalyticsTotals): AnalyticsTotals {
  const result = { ...a };
  for (const key of Object.keys(b) as (keyof AnalyticsTotals)[]) {
    if (key === 'clickThroughRate') continue;
    result[key] = (a[key] ?? 0) + (b[key] ?? 0);
  }
  return result;
}

/** Indicateurs quotidiens d'une carte de démonstration entre deux dates incluses (AAAA-MM-JJ). */
export function demoCardAnalytics(cardId: string, from: string, to: string): CardAnalytics {
  const series = [];
  let totals = emptyTotals();
  for (let cursor = new Date(`${from}T00:00:00Z`); cursor <= new Date(`${to}T00:00:00Z`);) {
    const period = cursor.toISOString().slice(0, 10);
    const day = dayTotals(cardId, period);
    series.push({ period, totals: day });
    totals = addTotals(totals, day);
    cursor = new Date(cursor.getTime() + 86_400_000);
  }
  totals.clickThroughRate = totals.views > 0 ? totals.clicks / totals.views : undefined;
  return {
    cardId,
    from,
    to,
    granularity: 'DAY',
    totals,
    excludedBots: Math.round(totals.views * 0.04),
    excludedDuplicates: Math.round(totals.views * 0.07),
    countries:
      totals.views > 0
        ? {
            SN: Math.round(totals.views * 0.78),
            CI: Math.round(totals.views * 0.12),
            FR: Math.round(totals.views * 0.1),
          }
        : {},
    series,
  };
}
