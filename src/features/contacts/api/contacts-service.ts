import type { Page } from '@/types/common';
import type {
  Contact,
  ContactDetail,
  ContactFilters,
  ContactInput,
  ContactInteraction,
  ContactNote,
  ContactReminder,
  InteractionType,
} from '@/types/contact';

export type ContactsService = {
  /** Contacts personnels, les plus récents d'abord. */
  list(filters?: ContactFilters): Promise<Page<Contact>>;
  /** Tags utilisés par l'ensemble des contacts. */
  tags(): Promise<string[]>;
  get(contactId: string): Promise<ContactDetail>;
  /** Le backend renvoie le contact seul (ContactResponse), sans notes ni activité. */
  create(input: ContactInput): Promise<Contact>;
  /** Remplacement complet. */
  update(contactId: string, input: ContactInput): Promise<Contact>;
  /** Effacement définitif (contact, notes, interactions et rappels). */
  erase(contactId: string): Promise<void>;
  addNote(contactId: string, body: string): Promise<ContactNote>;
  deleteNote(contactId: string, noteId: string): Promise<void>;
  addInteraction(
    contactId: string,
    input: { type: InteractionType; occurredAt?: string | undefined; summary?: string | undefined },
  ): Promise<ContactInteraction>;
  addReminder(contactId: string, input: { title: string; dueAt: string }): Promise<ContactReminder>;
  setReminderDone(reminderId: string, done: boolean): Promise<ContactReminder>;
  export(format: 'csv' | 'vcf'): Promise<{ blob: Blob; filename: string }>;
};
