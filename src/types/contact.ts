/** Backend : contacts.domain.* */
export type ContactCategory = 'PROSPECT' | 'CLIENT' | 'PARTNER' | 'SUPPLIER' | 'OTHER';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'WON' | 'LOST';
/** MANUAL : saisi par l'utilisateur ; CARD_FORM : laissé par un visiteur de la carte. */
export type ContactSource = 'MANUAL' | 'CARD_FORM';
export type InteractionType = 'CALL' | 'EMAIL' | 'MEETING' | 'WHATSAPP' | 'MESSAGE' | 'OTHER';

export type ContactConsent = {
  given: boolean;
  givenAt?: string | undefined;
  /** FORM : case cochée par la personne ; DECLARED : recueilli de vive voix. */
  origin?: string | undefined;
  textVersion?: string | undefined;
  marketing: boolean;
};

/** Contact résumé (backend : ContactResponse). */
export type Contact = {
  id: string;
  organizationId?: string | undefined;
  collectedBy?: string | undefined;
  firstName?: string | undefined;
  lastName?: string | undefined;
  company?: string | undefined;
  jobTitle?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  category: ContactCategory;
  leadStatus: LeadStatus;
  source: ContactSource;
  tags: string[];
  consent: ContactConsent;
  createdAt: string;
};

export type ContactNote = {
  id: string;
  authorUserId?: string | undefined;
  body: string;
  createdAt: string;
};
export type ContactInteraction = {
  id: string;
  authorUserId?: string | undefined;
  type: InteractionType;
  occurredAt: string;
  summary?: string | undefined;
};
export type ContactReminder = {
  id: string;
  contactId: string;
  title: string;
  dueAt: string;
  doneAt?: string | undefined;
};

/** Contact détaillé (backend : ContactDetailResponse). */
export type ContactDetail = {
  contact: Contact;
  website?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  metOn?: string | undefined;
  metLocation?: string | undefined;
  /** Message laissé via le formulaire de la carte. */
  message?: string | undefined;
  sourceCardId?: string | undefined;
  notes: ContactNote[];
  interactions: ContactInteraction[];
  reminders: ContactReminder[];
};

/** Création ou remplacement complet (backend : ContactRequest). */
export type ContactInput = {
  firstName?: string | undefined;
  lastName?: string | undefined;
  company?: string | undefined;
  jobTitle?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  website?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  category?: ContactCategory | undefined;
  leadStatus?: LeadStatus | undefined;
  metOn?: string | undefined;
  metLocation?: string | undefined;
  tags?: string[] | undefined;
  /** À la création seulement : contact d'entreprise (ignoré par le remplacement). */
  organizationId?: string | undefined;
  consentDeclared: boolean;
  marketingConsent: boolean;
};

export type ContactFilters = {
  /** Contacts d'entreprise de cette organisation ; absent : contacts personnels. */
  organizationId?: string | undefined;
  q?: string | undefined;
  tag?: string | undefined;
  category?: ContactCategory | undefined;
  status?: LeadStatus | undefined;
  page?: number | undefined;
  size?: number | undefined;
};

/** Coordonnées laissées par un visiteur sur une carte publique (backend : PublicContactRequest). */
export type PublicContactRequest = {
  firstName: string;
  lastName: string;
  email?: string | undefined;
  phone?: string | undefined;
  company?: string | undefined;
  jobTitle?: string | undefined;
  message?: string | undefined;
  consent: boolean;
  marketingConsent: boolean;
  /** Champ anti-robot, laissé vide par un humain. */
  website?: string | undefined;
};

export const MAX_CONTACT_TAGS = 20;
export const MAX_TAG_LENGTH = 40;
