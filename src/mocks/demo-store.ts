import type { Card } from '@/types/card';
import type { ContactDetail } from '@/types/contact';
import type { DesignOverrides } from '@/types/design';
import type { QrSettings } from '@/types/qr';
import type { Invitation, Organization, OrganizationRole, Unit } from '@/types/organization';
import type { CardOrder, IncludedCard, NfcChip, PhysicalCard } from '@/types/physical-card';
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
  /** Offre par collaborateur : nombre de sièges. */
  seats?: number | undefined;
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
  /** Cartes offertes par le paiement d'une offre ; `orderId` une fois commandée. */
  includedCards?: (IncludedCard & { orderId?: string | undefined })[];
  physicalCards?: PhysicalCard[];
  nfcChips?: NfcChip[];
};
type StoreShape = Record<string, AccountData>;

/** Organisation de démonstration, partagée entre les comptes qui en sont membres. */
export type DemoOrganization = {
  organization: Omit<Organization, 'myRole'>;
  members: {
    membershipId: string;
    accountId: string;
    role: OrganizationRole;
    joinedAt: string;
    departmentId?: string | undefined;
    teamIds: string[];
  }[];
  invitations: (Invitation & { token: string })[];
  units: Unit[];
  profiles: Profile[];
  cards: Card[];
  design?: DemoCardDesign | undefined;
  subscription?: DemoSubscription | undefined;
  trialUsed?: boolean | undefined;
  payments?: Payment[] | undefined;
  /** Contacts laissés depuis les cartes d'entreprise. */
  contacts?: ContactDetail[] | undefined;
};

const STORAGE_KEY = 'elyscard.demo.store';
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
    store = (raw ? (JSON.parse(raw) as StoreShape | null) : null) ?? seed();
  } catch {
    store = seed();
  }
  return store;
}

function persist() {
  // Rien à écrire tant que les comptes n'ont pas été chargés (sinon « null » écraserait leurs données).
  if (!store) return;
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

/** Recherche d'une carte et de ses données, tous comptes et organisations confondus (page publique). */
export function findDemoCardByPublicId(publicId: string) {
  for (const data of Object.values(load())) {
    const card = data.cards.find((item) => item.publicId === publicId);
    if (card) return { card, data };
  }
  for (const org of Object.values(demoOrganizations())) {
    const card = org.cards.find((item) => item.publicId === publicId);
    if (card) {
      // Carte d'entreprise : le design de l'organisation s'applique, les contacts lui reviennent.
      const data: AccountData = {
        cards: org.cards,
        profiles: org.profiles,
        designs: org.design ? { [card.id]: org.design } : {},
        contacts: (org.contacts ??= []),
      };
      return { card, data };
    }
  }
  return null;
}

/** Organisations dont le compte est membre actif. */
export function memberOrganizations(accountId: string): DemoOrganization[] {
  return Object.values(demoOrganizations()).filter((org) =>
    org.members.some((member) => member.accountId === accountId),
  );
}

/** Carte du compte, ou carte d'entreprise d'une organisation dont il est membre. */
export function findAccessibleCard(accountId: string, cardId: string): Card | undefined {
  return (
    demoAccount(accountId).cards.find((card) => card.id === cardId) ??
    memberOrganizations(accountId)
      .flatMap((org) => org.cards)
      .find((card) => card.id === cardId)
  );
}

/** Profil du compte, ou profil d'entreprise d'une organisation dont il est membre. */
export function findAccessibleProfile(accountId: string, profileId: string): Profile | undefined {
  return (
    demoAccount(accountId).profiles.find((profile) => profile.id === profileId) ??
    memberOrganizations(accountId)
      .flatMap((org) => org.profiles)
      .find((profile) => profile.id === profileId)
  );
}

export function saveDemoStore() {
  persist();
  persistOrganizations();
}

const ORGANIZATIONS_KEY = 'elyscard.demo.organizations';
let organizations: Record<string, DemoOrganization> | null = null;

/** Organisations de démonstration, par identifiant (persistées dans le navigateur). */
export function demoOrganizations(): Record<string, DemoOrganization> {
  if (organizations) return organizations;
  try {
    const raw = window.localStorage.getItem(ORGANIZATIONS_KEY);
    organizations = raw ? (JSON.parse(raw) as Record<string, DemoOrganization>) : {};
  } catch {
    organizations = {};
  }
  return organizations;
}

function persistOrganizations() {
  if (!organizations) return;
  try {
    window.localStorage.setItem(ORGANIZATIONS_KEY, JSON.stringify(organizations));
  } catch {
    // Démonstration : la persistance est facultative.
  }
}

export function resetDemoStore() {
  store = null;
  organizations = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(ORGANIZATIONS_KEY);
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
