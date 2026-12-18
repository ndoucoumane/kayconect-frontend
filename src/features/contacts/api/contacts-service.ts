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
  /**
   * Contacts personnels, ou d'une organisation (tous avec CONTACTS_MANAGE, sinon ceux que l'on a
   * collectés), les plus récents d'abord.
   */
  list(filters?: ContactFilters): Promise<Page<Contact>>;
  /** Tags utilisés dans le périmètre (personnel ou organisation). */
  tags(organizationId?: string): Promise<string[]>;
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
  /** Mes rappels non faits arrivés à échéance, tous contacts confondus. */
  dueReminders(): Promise<ContactReminder[]>;
  export(format: 'csv' | 'vcf', organizationId?: string): Promise<{ blob: Blob; filename: string }>;
};
