/**
 * Contrat frontend ↔ backend : chaque méthode des services REST est appelée, la requête émise
 * est capturée puis confrontée à l'instantané de la spécification OpenAPI du backend
 * (méthode, chemin, champs du corps). Mettre à jour l'instantané : `npm run contract:update`.
 */
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { authApi } from '@/features/auth/api/auth-api';
import { analyticsApi } from '@/features/analytics/api/analytics-api';
import { cardsApi } from '@/features/cards/api/cards-api';
import { contactsApi } from '@/features/contacts/api/contacts-api';
import { designApi } from '@/features/design/api/design-api';
import { profilesApi } from '@/features/profiles/api/profiles-api';
import { publicCardApi } from '@/features/public-card/api/public-card-api';
import { physicalCardsApi } from '@/features/physical-cards/api/physical-cards-api';
import { organizationsApi } from '@/features/organizations/api/organizations-api';
import { pricingApi } from '@/features/pricing/api/pricing-api';
import { qrApi } from '@/features/qr/api/qr-api';
import { subscriptionApi, subscriptionApiFor } from '@/features/subscription/api/subscription-api';
import contract from './__contract__/openapi-operations.json';
import { httpClient } from './http-client';

type Operation = { method: string; path: string; requestFields?: string[]; produces?: string[] };
type Captured = { method: string; path: string; body: unknown; accept: string };

const operations = contract.operations as Operation[];
const API_PREFIX = '/api/v1';
const ID = '00000000-0000-0000-0000-000000000001';

/** Nombre de variables d'un chemin : comme Spring, un chemin littéral l'emporte sur un gabarit. */
const variables = (path: string) => path.split('{').length - 1;
const byPriority = [...operations].sort((a, b) => variables(a.path) - variables(b.path));

/** Opération du backend correspondant à une requête réelle (gabarits {id} acceptés). */
function findOperation(method: string, path: string) {
  return byPriority.find((operation) => {
    if (operation.method !== method) return false;
    const pattern = new RegExp(
      `^${operation.path.replace(/\{[^}]+\}/g, '[^/]+').replace(/\./g, '\\.')}$`,
    );
    return pattern.test(path);
  });
}

const captured: Captured[] = [];
const originalAdapter = httpClient.defaults.adapter;

beforeAll(() => {
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    const url = new URL(config.url ?? '', 'http://contrat.test');
    captured.push({
      method: (config.method ?? 'get').toUpperCase(),
      path: `${API_PREFIX}${url.pathname}`,
      body: typeof config.data === 'string' ? JSON.parse(config.data) : config.data,
      accept: String(config.headers.Accept ?? ''),
    });
    const data =
      config.responseType === 'blob'
        ? new Blob(['x'])
        : { content: [], actions: {}, message: 'ok' };
    return { data, status: 200, statusText: 'OK', headers: {}, config };
  };
  httpClient.defaults.adapter = adapter;
});

afterAll(() => {
  if (originalAdapter) httpClient.defaults.adapter = originalAdapter;
});

const file = new File(['x'], 'fichier.pdf', { type: 'application/pdf' });
const profileDetails = {
  firstName: 'Awa',
  lastName: 'Diop',
  jobTitle: 'Directrice commerciale',
  phone: '+221771234567',
  contactVisibility: {
    phone: 'PUBLIC',
    whatsapp: 'PUBLIC',
    email: 'PUBLIC',
    website: 'PUBLIC',
    address: 'PRIVATE',
  },
} as const;
const contactInput = {
  firstName: 'Moussa',
  phone: '+221776543210',
  tags: ['Salon'],
  consentDeclared: true,
  marketingConsent: false,
};
const publicCard = {
  publicId: 'k7Qm2xPa',
  actions: { vcard: '/api/v1/public/cards/k7Qm2xPa/vcard' },
} as never;

/** Arguments d'appel de chaque méthode ; une méthode absente fait échouer le test. */
const calls: Record<string, Record<string, () => Promise<unknown> | unknown>> = {
  authApi: {
    register: () =>
      authApi.register({
        email: 'a@b.sn',
        password: 'Teranga-Connexion-26',
        firstName: 'A',
        lastName: 'B',
        locale: 'fr',
      }),
    login: () => authApi.login({ email: 'a@b.sn', password: 'x' }),
    refresh: () => authApi.refresh('jeton'),
    logout: () => authApi.logout('jeton'),
    verifyEmail: () => authApi.verifyEmail('jeton'),
    resendVerification: () => authApi.resendVerification('a@b.sn'),
    forgotPassword: () => authApi.forgotPassword('a@b.sn'),
    resetPassword: () =>
      authApi.resetPassword({ token: 'jeton', newPassword: 'Teranga-Connexion-26' }),
    getCurrentAccount: () => authApi.getCurrentAccount(),
    updateAccount: () =>
      authApi.updateAccount({
        firstName: 'Awa',
        lastName: 'Diop',
        phone: '+221771234567',
        locale: 'fr',
      }),
    changePassword: () => authApi.changePassword('Ancien-Secret-26', 'Teranga-Connexion-26'),
    listSessions: () => authApi.listSessions(),
    revokeSession: () => authApi.revokeSession(ID),
  },
  cardsApi: {
    list: () => cardsApi.list({ status: 'ACTIVE' }),
    get: () => cardsApi.get(ID),
    create: () =>
      cardsApi.create({ profileId: ID, label: 'Carte', headline: 'Accroche', alias: 'awa-diop' }),
    update: () => cardsApi.update(ID, { profileId: ID, label: 'Carte', headline: 'Accroche' }),
    checkAlias: () => cardsApi.checkAlias('awa-diop'),
    changeAlias: () => cardsApi.changeAlias(ID, 'awa-diop'),
    removeAlias: () => cardsApi.removeAlias(ID),
    runAction: async () => {
      for (const action of [
        'publish',
        'suspend',
        'reactivate',
        'archive',
        'duplicate',
        'make-primary',
      ] as const) {
        await cardsApi.runAction(ID, action);
      }
    },
  },
  profilesApi: {
    list: () => profilesApi.list(),
    get: () => profilesApi.get(ID),
    create: () => profilesApi.create(profileDetails),
    update: () => profilesApi.update(ID, profileDetails),
    checkSlug: () => profilesApi.checkSlug('awa-diop'),
    changeSlug: () => profilesApi.changeSlug(ID, 'awa-diop'),
    setActive: async () => {
      await profilesApi.setActive(ID, false);
      await profilesApi.setActive(ID, true);
    },
    setSocialLinks: () =>
      profilesApi.setSocialLinks(ID, [
        { platform: 'LINKEDIN', url: 'https://linkedin.com/in/a', visibility: 'PUBLIC' },
      ]),
    addLink: () =>
      profilesApi.addLink(ID, {
        type: 'LINK',
        label: 'Site',
        url: 'https://a.sn',
        visibility: 'PUBLIC',
      }),
    updateLink: () =>
      profilesApi.updateLink(ID, ID, {
        type: 'PORTFOLIO',
        label: 'Site',
        url: 'https://a.sn',
        position: 0,
      }),
    deleteLink: () => profilesApi.deleteLink(ID, ID),
    uploadPhoto: () => profilesApi.uploadPhoto(ID, file),
    deletePhoto: () => profilesApi.deletePhoto(ID),
    uploadDocument: () => profilesApi.uploadDocument(ID, file, 'Plaquette', 'PUBLIC'),
    deleteDocument: () => profilesApi.deleteDocument(ID, ID),
  },
  analyticsApi: {
    forCard: () => analyticsApi.forCard(ID, { from: '2026-11-18', to: '2026-12-17' }),
    scans: () => analyticsApi.scans(ID, { from: '2026-11-18', to: '2026-12-17' }),
  },
  designApi: {
    listTemplates: () => designApi.listTemplates(),
    getCardDesign: () => designApi.getCardDesign(ID),
    saveCardDesign: () =>
      designApi.saveCardDesign(ID, {
        templateKey: 'elyscard-classic',
        overrides: { layout: 'BANNER' },
        upgradeToLatest: false,
      }),
    resetCardDesign: () => designApi.resetCardDesign(ID),
  },
  qrApi: {
    get: () => qrApi.get(ID),
    update: () =>
      qrApi.update(ID, {
        errorCorrection: 'H',
        margin: 4,
        foregroundColor: '#000000',
        backgroundColor: '#FFFFFF',
      }),
    download: async () => {
      await qrApi.download(ID, 'png', 1024);
      await qrApi.download(ID, 'svg');
    },
  },
  contactsApi: {
    list: async () => {
      await contactsApi.list({ q: 'awa', tag: 'Salon', category: 'CLIENT', status: 'NEW' });
      await contactsApi.list({ organizationId: ID });
    },
    tags: () => contactsApi.tags(ID),
    get: () => contactsApi.get(ID),
    create: () => contactsApi.create(contactInput),
    update: () => contactsApi.update(ID, contactInput),
    erase: () => contactsApi.erase(ID),
    addNote: () => contactsApi.addNote(ID, 'Note'),
    deleteNote: () => contactsApi.deleteNote(ID, ID),
    addInteraction: () => contactsApi.addInteraction(ID, { type: 'CALL', summary: 'Appel' }),
    addReminder: () =>
      contactsApi.addReminder(ID, { title: 'Relancer', dueAt: '2026-12-20T10:00:00Z' }),
    setReminderDone: () => contactsApi.setReminderDone(ID, true),
    dueReminders: () => contactsApi.dueReminders(),
    export: async () => {
      await contactsApi.export('csv');
      await contactsApi.export('vcf', ID);
    },
  },
  organizationsApi: {
    list: () => organizationsApi.list(),
    get: () => organizationsApi.get(ID),
    create: () =>
      organizationsApi.create({
        name: 'Teranga Logistique',
        legalName: 'Teranga Logistique SARL',
        registrationNumber: 'SN-DKR-2026-B-123',
        taxId: '0123456789',
        email: 'contact@teranga.sn',
        phone: '+221338000000',
        website: 'https://teranga.sn',
        addressLine: 'Mermoz',
        city: 'Dakar',
        countryCode: 'SN',
        brandColor: '#2445D8',
      }),
    update: () => organizationsApi.update(ID, { name: 'Teranga Logistique' }),
    uploadLogo: () =>
      organizationsApi.uploadLogo(ID, new File(['x'], 'logo.png', { type: 'image/png' })),
    deleteLogo: () => organizationsApi.deleteLogo(ID),
    members: () => organizationsApi.members(ID),
    changeRole: () => organizationsApi.changeRole(ID, ID, 'MANAGER'),
    assignUnits: () => organizationsApi.assignUnits(ID, ID, { departmentId: ID, teamIds: [ID] }),
    removeMember: () => organizationsApi.removeMember(ID, ID),
    leave: () => organizationsApi.leave(ID),
    invitations: () => organizationsApi.invitations(ID),
    invite: () => organizationsApi.invite(ID, { email: 'a@b.sn', role: 'MEMBER' }),
    resendInvitation: () => organizationsApi.resendInvitation(ID, ID),
    revokeInvitation: () => organizationsApi.revokeInvitation(ID, ID),
    myInvitations: () => organizationsApi.myInvitations(),
    resolveInvitation: () => organizationsApi.resolveInvitation('jeton'),
    acceptInvitation: () => organizationsApi.acceptInvitation(ID),
    declineInvitation: () => organizationsApi.declineInvitation(ID),
    units: () => organizationsApi.units(ID),
    createUnit: () =>
      organizationsApi.createUnit(ID, {
        type: 'TEAM',
        name: 'Ventes',
        description: 'Dakar',
        parentId: ID,
      }),
    updateUnit: () => organizationsApi.updateUnit(ID, ID, { name: 'Ventes' }),
    deleteUnit: () => organizationsApi.deleteUnit(ID, ID),
    profiles: () => organizationsApi.profiles(ID),
    createProfile: () =>
      organizationsApi.createProfile(ID, {
        firstName: 'Awa',
        lastName: 'Diop',
        jobTitle: 'Directrice',
      }),
    cards: () => organizationsApi.cards(ID),
    createCard: () =>
      organizationsApi.createCard(ID, { profileId: ID, label: 'Carte', holderMembershipId: ID }),
    assignHolder: () => organizationsApi.assignHolder(ID, ID, ID),
    releaseHolder: () => organizationsApi.releaseHolder(ID, ID),
    assignedCards: () => organizationsApi.assignedCards(),
    design: () => organizationsApi.design(ID),
    saveDesign: () =>
      organizationsApi.saveDesign(ID, { templateKey: 'elyscard-classic', upgradeToLatest: true }),
    resetDesign: () => organizationsApi.resetDesign(ID),
    analytics: () => organizationsApi.analytics(ID, { from: '2026-11-18', to: '2026-12-17' }),
  },
  organizationSubscriptionApi: Object.fromEntries(
    Object.keys(subscriptionApiFor(ID)).map((method) => [
      method,
      () => {
        const api = subscriptionApiFor(ID);
        if (method === 'checkout') return api.checkout('BUSINESS', 'YEARLY', 5);
        if (method === 'startTrial') return api.startTrial('BUSINESS', 5);
        if (method === 'cancelPayment') return api.cancelPayment(ID);
        if (method === 'invoicePdf') return api.invoicePdf({ id: ID, number: 'KC-2026-000002' });
        return (api[method as keyof typeof api] as () => Promise<unknown>)();
      },
    ]),
  ),
  physicalCardsApi: {
    placeOrder: () =>
      physicalCardsApi.placeOrder({
        items: [
          { productCode: 'PVC_NFC', quantity: 2, digitalCardId: ID, printedTitle: 'Directrice' },
        ],
        fulfillment: 'DELIVERY',
        deliveryZoneCode: 'DAKAR',
        recipientName: 'Awa Diop',
        recipientPhone: '+221771234567',
        addressLine: 'Sacré-Cœur 3',
        city: 'Dakar',
        countryCode: 'SN',
        deliveryNotes: 'Après 14 h',
      }),
    orders: () => physicalCardsApi.orders(),
    order: () => physicalCardsApi.order(ID),
    cancelOrder: () => physicalCardsApi.cancelOrder(ID),
    includedCards: () => physicalCardsApi.includedCards(),
    placeIncludedOrder: () =>
      physicalCardsApi.placeIncludedOrder(ID, {
        digitalCardId: ID,
        printedName: 'Awa Diop',
        printedTitle: 'Directrice',
        fulfillment: 'DELIVERY',
        deliveryZoneCode: 'DAKAR',
        recipientName: 'Awa Diop',
        recipientPhone: '+221771234567',
        addressLine: 'Sacré-Cœur 3',
        city: 'Dakar',
        countryCode: 'SN',
        deliveryNotes: 'Après 14 h',
      }),
    physicalCards: () => physicalCardsApi.physicalCards(),
    chips: () => physicalCardsApi.chips(),
    openNfcSession: () => physicalCardsApi.openNfcSession({ digitalCardId: ID }),
    confirmNfcSession: () =>
      physicalCardsApi.confirmNfcSession(
        { id: ID, token: 'jeton' },
        { uid: '04:A2:3B:4C:5D:6E:80', model: 'NTAG215' },
      ),
    deactivateChip: () => physicalCardsApi.deactivateChip(ID, 'Perte'),
  },
  subscriptionApi: {
    get: () => subscriptionApi.get(),
    startTrial: () => subscriptionApi.startTrial('PRO'),
    checkout: () => subscriptionApi.checkout('PRO', 'YEARLY'),
    cancelPayment: () => subscriptionApi.cancelPayment(ID),
    cancel: () => subscriptionApi.cancel(),
    resume: () => subscriptionApi.resume(),
    payments: () => subscriptionApi.payments(),
    invoices: () => subscriptionApi.invoices(),
    invoicePdf: () => subscriptionApi.invoicePdf({ id: ID, number: 'KC-2026-000001' }),
  },
  pricingApi: {
    plans: () => pricingApi.plans(),
    cardProducts: () => pricingApi.cardProducts(),
    deliveryZones: () => pricingApi.deliveryZones(),
  },
  publicCardApi: {
    get: () => publicCardApi.get('k7Qm2xPa'),
    vcardUrl: () => publicCardApi.vcardUrl(publicCard),
    vcardFile: () => undefined, // Démonstration uniquement : le backend fournit la vCard par lien direct.
    submitContactRequest: () =>
      publicCardApi.submitContactRequest('k7Qm2xPa', {
        firstName: 'Awa',
        lastName: 'Diop',
        email: 'a@b.sn',
        consent: true,
        marketingConsent: false,
        website: '',
      }),
    report: () => publicCardApi.report('k7Qm2xPa', 'SHARE'),
  },
};

const services: Record<string, object> = {
  authApi,
  pricingApi,
  subscriptionApi,
  physicalCardsApi,
  organizationsApi,
  organizationSubscriptionApi: subscriptionApiFor(ID),
  cardsApi,
  profilesApi,
  analyticsApi,
  designApi,
  qrApi,
  contactsApi,
  publicCardApi,
};

describe('contrat de l’API', () => {
  it('couvre toutes les méthodes des services REST', () => {
    for (const [name, service] of Object.entries(services)) {
      const methods = Object.entries(service)
        .filter(([, value]) => typeof value === 'function')
        .map(([key]) => key)
        .sort();
      expect(Object.keys(calls[name] ?? {}).sort(), name).toEqual(methods);
    }
  });

  it('n’appelle que des opérations existantes, avec des champs et un Accept connus du backend', async () => {
    for (const service of Object.values(calls)) {
      for (const call of Object.values(service)) await call();
    }
    expect(captured.length).toBeGreaterThan(50);

    const problems: string[] = [];
    for (const request of captured) {
      const operation = findOperation(request.method, request.path);
      if (!operation) {
        problems.push(`${request.method} ${request.path} : opération inconnue du backend`);
        continue;
      }
      // Fichiers (image, CSV, vCard) : un Accept JSON est refusé par le backend (406).
      const { produces } = operation;
      if (produces) {
        const accepted = request.accept.split(',').map((type) => type.split(';')[0]?.trim());
        if (!accepted.some((type) => type && produces.includes(type))) {
          problems.push(
            `${request.method} ${operation.path} : Accept « ${request.accept} », attendu ${produces.join(' ou ')}`,
          );
        }
      }
      if (
        request.body &&
        typeof request.body === 'object' &&
        !(request.body instanceof FormData) &&
        operation.requestFields
      ) {
        for (const field of Object.keys(request.body)) {
          if (!operation.requestFields.includes(field)) {
            problems.push(`${request.method} ${operation.path} : champ « ${field} » inconnu`);
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('construit une URL de vCard absolue sur l’origine de l’API', () => {
    expect(publicCardApi.vcardUrl(publicCard)).toBe(
      'http://localhost:8080/api/v1/public/cards/k7Qm2xPa/vcard',
    );
  });
});
