import { PROBLEM_JSON } from '@/services/api/api-error';
import { endpoints } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/http-client';
import type { Page } from '@/types/common';
import type {
  Contact,
  ContactDetail,
  ContactInteraction,
  ContactNote,
  ContactReminder,
} from '@/types/contact';
import type { ContactsService } from './contacts-service';

function filenameFrom(header: unknown, fallback: string) {
  const match = typeof header === 'string' ? /filename="?([^";]+)"?/i.exec(header) : null;
  return match?.[1] ?? fallback;
}

export const contactsApi: ContactsService = {
  async list({ organizationId, q, tag, category, status, page = 0, size = 20 } = {}) {
    const { data } = await httpClient.get<Page<Contact>>(endpoints.contacts.list, {
      params: { organizationId, q: q || undefined, tag, category, status, page, size },
    });
    return data;
  },

  async tags(organizationId) {
    const { data } = await httpClient.get<string[]>(endpoints.contacts.tags, {
      params: { organizationId },
    });
    return data;
  },

  async get(contactId) {
    const { data } = await httpClient.get<ContactDetail>(endpoints.contacts.detail(contactId));
    return data;
  },

  async create(input) {
    const { data } = await httpClient.post<Contact>(endpoints.contacts.list, input);
    return data;
  },

  async update(contactId, input) {
    const { data } = await httpClient.put<Contact>(endpoints.contacts.detail(contactId), input);
    return data;
  },

  async erase(contactId) {
    await httpClient.delete(endpoints.contacts.detail(contactId));
  },

  async addNote(contactId, body) {
    const { data } = await httpClient.post<ContactNote>(endpoints.contacts.notes(contactId), {
      body,
    });
    return data;
  },

  async deleteNote(contactId, noteId) {
    await httpClient.delete(endpoints.contacts.note(contactId, noteId));
  },

  async addInteraction(contactId, input) {
    const { data } = await httpClient.post<ContactInteraction>(
      endpoints.contacts.interactions(contactId),
      input,
    );
    return data;
  },

  async addReminder(contactId, input) {
    const { data } = await httpClient.post<ContactReminder>(
      endpoints.contacts.reminders(contactId),
      input,
    );
    return data;
  },

  async setReminderDone(reminderId, done) {
    const { data } = await httpClient.patch<ContactReminder>(
      endpoints.contacts.reminder(reminderId),
      { done },
    );
    return data;
  },

  async dueReminders() {
    const { data } = await httpClient.get<ContactReminder[]>(endpoints.contacts.dueReminders);
    return data;
  },

  async export(format, organizationId) {
    const response = await httpClient.get<Blob>(
      format === 'csv' ? endpoints.contacts.exportCsv : endpoints.contacts.exportVcf,
      {
        params: { organizationId },
        responseType: 'blob',
        // Le backend ne produit que le fichier : un Accept JSON serait refusé (406).
        headers: { Accept: `${format === 'csv' ? 'text/csv' : 'text/vcard'}, ${PROBLEM_JSON}` },
      },
    );
    return {
      blob: response.data,
      filename: filenameFrom(
        response.headers['content-disposition'],
        `contacts-kayconnect.${format}`,
      ),
    };
  },
};
