import { currentDemoAccountId } from '@/features/auth/api/auth-mock';
import { buildVCard } from '@/lib/vcard';
import { demoAccount, demoDelay, demoNow, saveDemoStore } from '@/mocks/demo-store';
import { ApiError } from '@/services/api/api-error';
import {
  MAX_CONTACT_TAGS,
  MAX_TAG_LENGTH,
  type ContactDetail,
  type ContactInput,
} from '@/types/contact';
import type { ContactsService } from './contacts-service';

/** Contacts de DÉMONSTRATION : mêmes règles que le backend. */
function contacts(): ContactDetail[] {
  const accountId = currentDemoAccountId();
  if (!accountId)
    throw new ApiError('Votre session a expiré. Veuillez vous reconnecter.', { status: 401 });
  const data = demoAccount(accountId);
  data.contacts ??= [];
  return data.contacts;
}

/**
 * Contacts personnels, ou d'une organisation. En démonstration, seuls ceux que l'on a collectés
 * (le backend montre tous ceux de l'organisation avec CONTACTS_MANAGE).
 */
const inScope = (organizationId?: string) =>
  contacts().filter((item) => item.contact.organizationId === organizationId);

const rule = (code: string, message: string) => new ApiError(message, { status: 422, code });

function find(contactId: string) {
  const found = contacts().find((item) => item.contact.id === contactId);
  if (!found) throw new ApiError('Contact introuvable.', { status: 404, code: 'NOT_FOUND' });
  return found;
}

/** Recherche insensible à la casse et aux accents. */
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function validate(input: ContactInput) {
  if (!input.firstName && !input.lastName && !input.company) {
    throw rule('CONTACT_IDENTITY_REQUIRED', 'Un nom, un prénom ou une entreprise est requis.');
  }
  if (!input.email && !input.phone)
    throw rule('CONTACT_UNREACHABLE', 'Un email ou un téléphone est requis.');
  const tags = (input.tags ?? []).map(normalizeTag);
  if (tags.length > MAX_CONTACT_TAGS) {
    throw rule('TOO_MANY_TAGS', `Un contact peut avoir au plus ${MAX_CONTACT_TAGS} tags.`);
  }
  if (tags.some((tag) => tag.length === 0 || tag.length > MAX_TAG_LENGTH)) {
    throw rule('INVALID_TAG', 'Tag invalide (1 à 40 caractères).');
  }
}

/** Comme le backend (ContactTag.normalize) : minuscules, espaces superflus retirés. */
export const normalizeTag = (tag: string) => tag.trim().replace(/\s+/g, ' ').toLowerCase();

function apply(target: ContactDetail, input: ContactInput, keepConsentFromForm: boolean) {
  const now = demoNow();
  Object.assign(target.contact, {
    firstName: input.firstName,
    lastName: input.lastName,
    company: input.company,
    jobTitle: input.jobTitle,
    email: input.email,
    phone: input.phone,
    category: input.category ?? target.contact.category,
    leadStatus: input.leadStatus ?? target.contact.leadStatus,
    tags: input.tags ? [...new Set(input.tags.map(normalizeTag))] : target.contact.tags,
  });
  // Un consentement recueilli par le formulaire de la carte ne se remplace pas par une déclaration.
  if (!keepConsentFromForm) {
    target.contact.consent = input.consentDeclared
      ? {
          given: true,
          givenAt: target.contact.consent.given ? target.contact.consent.givenAt : now,
          origin: 'DECLARED',
          textVersion: 'declared-v1',
          marketing: input.marketingConsent,
        }
      : { given: false, marketing: false };
  }
  Object.assign(target, {
    website: input.website,
    city: input.city,
    countryCode: input.countryCode,
    metOn: input.metOn,
    metLocation: input.metLocation,
  });
}

/** Cellule CSV : séparateur « ; », guillemets doublés, formules neutralisées (comme le backend). */
function csvCell(value: string | undefined) {
  let text = value ?? '';
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[;"\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export const contactsMock: ContactsService = {
  async list({ organizationId, q, tag, category, status, page = 0, size = 20 } = {}) {
    await demoDelay(250);
    const query = q ? normalize(q.trim()) : '';
    const filtered = inScope(organizationId)
      .map((item) => item.contact)
      .filter((contact) => {
        if (tag && !contact.tags.includes(normalizeTag(tag))) return false;
        if (category && contact.category !== category) return false;
        if (status && contact.leadStatus !== status) return false;
        if (!query) return true;
        return [contact.firstName, contact.lastName, contact.company, contact.email]
          .filter(Boolean)
          .some((value) => normalize(value!).includes(query));
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return {
      content: structuredClone(filtered.slice(page * size, (page + 1) * size)),
      page,
      size,
      totalElements: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / size)),
    };
  },

  async tags(organizationId) {
    await demoDelay(150);
    return [...new Set(inScope(organizationId).flatMap((item) => item.contact.tags))].sort((a, b) =>
      a.localeCompare(b, 'fr'),
    );
  },

  async get(contactId) {
    await demoDelay(200);
    return structuredClone(find(contactId));
  },

  async create(input) {
    await demoDelay();
    validate(input);
    const created: ContactDetail = {
      contact: {
        id: crypto.randomUUID(),
        category: 'PROSPECT',
        leadStatus: 'NEW',
        source: 'MANUAL',
        organizationId: input.organizationId,
        tags: [],
        consent: { given: false, marketing: false },
        createdAt: demoNow(),
      },
      notes: [],
      interactions: [],
      reminders: [],
    };
    apply(created, input, false);
    contacts().push(created);
    saveDemoStore();
    return structuredClone(created.contact);
  },

  async update(contactId, input) {
    await demoDelay();
    validate(input);
    const target = find(contactId);
    apply(target, input, target.contact.consent.origin === 'FORM');
    saveDemoStore();
    return structuredClone(target.contact);
  },

  async erase(contactId) {
    await demoDelay();
    const list = contacts();
    const index = list.findIndex((item) => item.contact.id === contactId);
    if (index === -1)
      throw new ApiError('Contact introuvable.', { status: 404, code: 'NOT_FOUND' });
    list.splice(index, 1);
    saveDemoStore();
  },

  async addNote(contactId, body) {
    await demoDelay();
    const note = { id: crypto.randomUUID(), body, createdAt: demoNow() };
    find(contactId).notes.unshift(note);
    saveDemoStore();
    return note;
  },

  async deleteNote(contactId, noteId) {
    await demoDelay();
    const target = find(contactId);
    target.notes = target.notes.filter((note) => note.id !== noteId);
    saveDemoStore();
  },

  async addInteraction(contactId, { type, occurredAt, summary }) {
    await demoDelay();
    const interaction = {
      id: crypto.randomUUID(),
      type,
      occurredAt: occurredAt ?? demoNow(),
      summary,
    };
    const target = find(contactId);
    target.interactions = [interaction, ...target.interactions].sort((a, b) =>
      b.occurredAt.localeCompare(a.occurredAt),
    );
    saveDemoStore();
    return interaction;
  },

  async addReminder(contactId, { title, dueAt }) {
    await demoDelay();
    const reminder = { id: crypto.randomUUID(), contactId, title, dueAt };
    find(contactId).reminders.push(reminder);
    saveDemoStore();
    return reminder;
  },

  async setReminderDone(reminderId, done) {
    await demoDelay();
    for (const item of contacts()) {
      const reminder = item.reminders.find((entry) => entry.id === reminderId);
      if (reminder) {
        reminder.doneAt = done ? demoNow() : undefined;
        saveDemoStore();
        return structuredClone(reminder);
      }
    }
    throw new ApiError('Rappel introuvable.', { status: 404, code: 'NOT_FOUND' });
  },

  async dueReminders() {
    await demoDelay(150);
    const now = demoNow();
    return structuredClone(
      contacts()
        .flatMap((item) => item.reminders)
        .filter((reminder) => !reminder.doneAt && reminder.dueAt <= now)
        .sort((a, b) => a.dueAt.localeCompare(b.dueAt)),
    );
  },

  async export(format, organizationId) {
    await demoDelay();
    const list = inScope(organizationId);
    if (format === 'vcf') {
      const content = list
        .map(({ contact, website, city }) =>
          buildVCard({
            firstName: contact.firstName ?? '',
            lastName: contact.lastName ?? contact.company ?? '',
            organization: contact.company,
            title: contact.jobTitle,
            phone: contact.phone,
            email: contact.email,
            website,
            address: city ? { city } : undefined,
          }),
        )
        .join('');
      return {
        blob: new Blob([content], { type: 'text/vcard;charset=utf-8' }),
        filename: 'contacts-kayconnect.vcf',
      };
    }
    const header = [
      'Prénom',
      'Nom',
      'Entreprise',
      'Fonction',
      'Email',
      'Téléphone',
      'Catégorie',
      'Statut',
      'Tags',
      'Ajouté le',
    ];
    const rows = list.map(({ contact }) =>
      [
        contact.firstName,
        contact.lastName,
        contact.company,
        contact.jobTitle,
        contact.email,
        contact.phone,
        contact.category,
        contact.leadStatus,
        contact.tags.join(', '),
        contact.createdAt.slice(0, 10),
      ]
        .map(csvCell)
        .join(';'),
    );
    // BOM UTF-8 : les accents s'affichent correctement à l'ouverture dans un tableur.
    const content = `\uFEFF${[header.join(';'), ...rows].join('\r\n')}\r\n`;
    return {
      blob: new Blob([content], { type: 'text/csv;charset=utf-8' }),
      filename: 'contacts-kayconnect.csv',
    };
  },
};

/** Contact laissé par un visiteur sur une carte publique de démonstration. */
export function recordDemoContactRequest(target: ContactDetail[], detail: ContactDetail) {
  target.push(detail);
  saveDemoStore();
}
