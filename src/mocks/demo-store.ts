import type { Card } from '@/types/card';
import type { ContactDetail } from '@/types/contact';
import type { DesignOverrides } from '@/types/design';
import type { QrSettings } from '@/types/qr';
import type { CardOrder, NfcChip, PhysicalCard } from '@/types/physical-card';
import type { BillingPeriod, Payment } from '@/types/subscription';
import type { Profile } from '@/types/profile';
import { demoContacts } from './demo-contacts';
import { DEMO_ACCOUNT_ID, demoCards, demoProfiles } from './demo-data';

/**
 * Magasin MODIFIABLE de la démonstration (VITE_DATA_SOURCE=mock) : cartes et profils par compte,
 * initialisés à partir des données d'exemple et conservés dans le navigateur.
 */
/** Design choisi pour une carte : modèle, version épinglée et personnalisations. */
export type DemoCardDesign = {
  templateKey: string;
  version: number;
  overrides?: DesignOverrides | undefined;
};

/** Réglages de rendu du QR Code d'une carte. */
export type DemoQrCode = QrSettings & { renderVersion: number; regeneratedAt?: string | undefined };

/** Abonnement de démonstration ; absent : offre gratuite. */
export type DemoSubscription = {
  planCode: string;
  trial: boolean;
  billingPeriod?: BillingPeriod | undefined;
  periodStart: string;
  periodEnd: string;
  cancelAtPeriodEnd: boolean;
};

type AccountData = {
  cards: Card[];
  profiles: Profile[];
  designs?: Record<string, DemoCardDesign>;
  qrCodes?: Record<string, DemoQrCode>;
  contacts?: ContactDetail[];
  subscription?: DemoSubscription;
  /** L'essai gratuit n'est proposé qu'une fois. */
  trialUsed?: boolean;
  payments?: Payment[];
  cardOrders?: CardOrder[];
  physicalCards?: PhysicalCard[];
  nfcChips?: NfcChip[];
};
type StoreShape = Record<string, AccountData>;

const STORAGE_KEY = 'kayconect.demo.store';
let store: StoreShape | null = null;

function seed(): StoreShape {
  return {
    [DEMO_ACCOUNT_ID]: {
      cards: structuredClone(demoCards),
      profiles: structuredClone(demoProfiles),
      contacts: structuredClone(demoContacts),
    },
  };
}

function load(): StoreShape {
  if (store) return store;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    store = raw ? (JSON.parse(raw) as StoreShape) : seed();
  } catch {
    store = seed();
  }
  return store;
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Démonstration : quota dépassé (photo volumineuse) — les données restent en mémoire.
  }
}

/** Lit puis modifie les données d'un compte ; la modification est enregistrée. */
export function demoAccount(accountId: string): AccountData {
  const data = load();
  data[accountId] ??= { cards: [], profiles: [] };
  return data[accountId];
}

/** Tous les profils de la démonstration, tous comptes confondus (unicité des identifiants publics). */
export function allDemoProfiles(): Profile[] {
  return Object.values(load()).flatMap((data) => data.profiles);
}

/** Recherche d'une carte et de son compte, tous comptes confondus (page publique). */
export function findDemoCardByPublicId(publicId: string) {
  for (const data of Object.values(load())) {
    const card = data.cards.find((item) => item.publicId === publicId);
    if (card) return { card, data };
  }
  return null;
}

export function saveDemoStore() {
  persist();
}

export function resetDemoStore() {
  store = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignoré
  }
}

export const demoNow = () => new Date().toISOString();

/** Identifiant aléatoire au format d'un publicId (8 caractères alphanumériques). */
export function randomPublicId() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  return Array.from(
    crypto.getRandomValues(new Uint8Array(8)),
    (byte) => alphabet[byte % alphabet.length],
  ).join('');
}

/** Latence simulée (nulle en test). */
export function demoDelay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, import.meta.env.MODE === 'test' ? 0 : ms));
}
