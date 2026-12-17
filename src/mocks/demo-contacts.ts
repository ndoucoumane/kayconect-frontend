import type { ContactDetail } from '@/types/contact';

/** Contacts de DÉMONSTRATION (personnes et entreprises fictives) du compte de démonstration. */
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const dayOnly = (days: number) => daysAgo(days).slice(0, 10);
const declared = (days: number, marketing = false) => ({
  given: true,
  givenAt: daysAgo(days),
  origin: 'DECLARED',
  textVersion: 'declared-v1',
  marketing,
});
const viaForm = (days: number, marketing = false) => ({
  given: true,
  givenAt: daysAgo(days),
  origin: 'FORM',
  textVersion: 'card-form-v1',
  marketing,
});
const none = { given: false, marketing: false };

type Seed = Omit<ContactDetail, 'contact'> & {
  contact: Omit<ContactDetail['contact'], 'id'> & { id: string };
};

const seed = (
  contact: Seed['contact'],
  details: Partial<Omit<Seed, 'contact'>> = {},
): ContactDetail => ({
  contact,
  notes: [],
  interactions: [],
  reminders: [],
  ...details,
});

export const demoContacts: ContactDetail[] = [
  seed(
    {
      id: 'demo-contact-1',
      firstName: 'Moussa',
      lastName: 'Sow',
      company: 'Teranga Logistique',
      jobTitle: 'Directeur des opérations',
      email: 'moussa.sow@teranga-logistique.sn',
      phone: '+221776543210',
      category: 'PROSPECT',
      leadStatus: 'QUALIFIED',
      source: 'MANUAL',
      tags: ['Salon PME 2026', 'Logistique'],
      consent: declared(18),
      createdAt: daysAgo(18),
    },
    {
      city: 'Dakar',
      countryCode: 'SN',
      metOn: dayOnly(18),
      metLocation: 'Salon des PME, CICAD',
      notes: [
        {
          id: 'note-1',
          body: 'Souhaite structurer sa force de vente sur trois régions. Budget à confirmer en janvier.',
          createdAt: daysAgo(17),
        },
      ],
      interactions: [
        {
          id: 'int-1',
          type: 'MEETING',
          occurredAt: daysAgo(18),
          summary: 'Premier échange sur le stand.',
        },
        {
          id: 'int-2',
          type: 'CALL',
          occurredAt: daysAgo(9),
          summary: 'Point téléphonique, envoi de la plaquette.',
        },
      ],
      reminders: [
        {
          id: 'rem-1',
          contactId: 'demo-contact-1',
          title: 'Relancer pour la proposition',
          dueAt: daysAgo(-3),
        },
      ],
    },
  ),
  seed(
    {
      id: 'demo-contact-2',
      firstName: 'Fatou',
      lastName: 'Ndiaye',
      company: 'Banque Atlantique Sahel',
      jobTitle: 'Responsable marketing',
      email: 'f.ndiaye@bas-finance.sn',
      phone: '+221781112233',
      category: 'CLIENT',
      leadStatus: 'WON',
      source: 'MANUAL',
      tags: ['Banque', 'Client clé'],
      consent: declared(64, true),
      createdAt: daysAgo(64),
    },
    {
      city: 'Dakar',
      countryCode: 'SN',
      metOn: dayOnly(64),
      metLocation: 'Rendez-vous client',
      interactions: [
        {
          id: 'int-3',
          type: 'EMAIL',
          occurredAt: daysAgo(5),
          summary: 'Envoi du bilan trimestriel.',
        },
      ],
    },
  ),
  seed(
    {
      id: 'demo-contact-3',
      firstName: 'Ibrahima',
      lastName: 'Kane',
      company: 'Kane & Associés',
      jobTitle: 'Avocat associé',
      email: 'i.kane@kane-associes.sn',
      category: 'PARTNER',
      leadStatus: 'CONTACTED',
      source: 'CARD_FORM',
      tags: ['Juridique'],
      consent: viaForm(4),
      createdAt: daysAgo(4),
    },
    {
      message:
        'Bonjour, nous accompagnons des PME sur leurs contrats commerciaux. Seriez-vous disponible pour échanger ?',
      sourceCardId: 'demo-card-main',
    },
  ),
  seed(
    {
      id: 'demo-contact-4',
      firstName: 'Aminata',
      lastName: 'Ba',
      company: 'Société Ivoirienne de Distribution',
      jobTitle: 'Acheteuse',
      email: 'aminata.ba@sid.ci',
      phone: '+2250701020304',
      category: 'PROSPECT',
      leadStatus: 'PROPOSAL',
      source: 'MANUAL',
      tags: ['Distribution', 'Côte d’Ivoire'],
      consent: declared(30),
      createdAt: daysAgo(30),
    },
    {
      city: 'Abidjan',
      countryCode: 'CI',
      metOn: dayOnly(30),
      metLocation: 'Forum Afrique de l’Ouest',
    },
  ),
  seed(
    {
      id: 'demo-contact-5',
      firstName: 'Cheikh',
      lastName: 'Fall',
      company: 'Imprimerie du Cap-Vert',
      jobTitle: 'Gérant',
      phone: '+221770009988',
      category: 'SUPPLIER',
      leadStatus: 'WON',
      source: 'MANUAL',
      tags: ['Fournisseur'],
      consent: declared(120),
      createdAt: daysAgo(120),
    },
    { city: 'Dakar', countryCode: 'SN' },
  ),
  seed(
    {
      id: 'demo-contact-6',
      firstName: 'Mariama',
      lastName: 'Diallo',
      email: 'mariama.diallo@exemple.sn',
      phone: '+221775556677',
      jobTitle: 'Consultante RH',
      category: 'PROSPECT',
      leadStatus: 'NEW',
      source: 'CARD_FORM',
      tags: [],
      consent: viaForm(1, true),
      createdAt: daysAgo(1),
    },
    {
      message: 'Rencontrées hier au salon : je vous laisse mes coordonnées pour la suite.',
      sourceCardId: 'demo-card-main',
    },
  ),
  seed(
    {
      id: 'demo-contact-7',
      firstName: 'Oumar',
      lastName: 'Traoré',
      company: 'Bamako Agro',
      jobTitle: 'Directeur commercial',
      email: 'o.traore@bamakoagro.ml',
      category: 'PROSPECT',
      leadStatus: 'LOST',
      source: 'MANUAL',
      tags: ['Agroalimentaire', 'Mali'],
      consent: none,
      createdAt: daysAgo(95),
    },
    { city: 'Bamako', countryCode: 'ML' },
  ),
  seed(
    {
      id: 'demo-contact-8',
      firstName: 'Adja',
      lastName: 'Mbaye',
      company: 'Groupe Sénégalaise des Eaux',
      jobTitle: 'Chargée de communication',
      email: 'adja.mbaye@gse.sn',
      category: 'CLIENT',
      leadStatus: 'WON',
      source: 'MANUAL',
      tags: ['Client clé', 'Salon PME 2026'],
      consent: declared(40, true),
      createdAt: daysAgo(40),
    },
    { city: 'Thiès', countryCode: 'SN' },
  ),
  seed(
    {
      id: 'demo-contact-9',
      company: 'Cabinet Horizon Conseil',
      email: 'contact@horizon-conseil.sn',
      category: 'PARTNER',
      leadStatus: 'QUALIFIED',
      source: 'MANUAL',
      tags: ['Conseil'],
      consent: declared(12),
      createdAt: daysAgo(12),
    },
    { city: 'Dakar', countryCode: 'SN' },
  ),
  seed(
    {
      id: 'demo-contact-10',
      firstName: 'Souleymane',
      lastName: 'Cissé',
      company: 'Ouaga Tech',
      jobTitle: 'Fondateur',
      phone: '+22670112233',
      category: 'PROSPECT',
      leadStatus: 'CONTACTED',
      source: 'MANUAL',
      tags: ['Numérique', 'Burkina Faso'],
      consent: declared(7),
      createdAt: daysAgo(7),
    },
    { city: 'Ouagadougou', countryCode: 'BF' },
  ),
  seed(
    {
      id: 'demo-contact-11',
      firstName: 'Khady',
      lastName: 'Sarr',
      company: 'Hôtel Saly Résidence',
      jobTitle: 'Directrice générale',
      email: 'k.sarr@saly-residence.sn',
      category: 'PROSPECT',
      leadStatus: 'NEW',
      source: 'MANUAL',
      tags: ['Hôtellerie', 'Salon PME 2026'],
      consent: declared(2),
      createdAt: daysAgo(2),
    },
    { city: 'Saly', countryCode: 'SN', metOn: dayOnly(2), metLocation: 'Salon des PME, CICAD' },
  ),
  seed(
    {
      id: 'demo-contact-12',
      firstName: 'Pape',
      lastName: 'Gueye',
      company: 'Transports Gueye',
      jobTitle: 'Gérant',
      phone: '+221771239876',
      category: 'OTHER',
      leadStatus: 'CONTACTED',
      source: 'MANUAL',
      tags: ['Logistique'],
      consent: declared(55),
      createdAt: daysAgo(55),
    },
    { city: 'Rufisque', countryCode: 'SN' },
  ),
];
