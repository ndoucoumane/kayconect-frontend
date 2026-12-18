import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import type { ContactFilters, ContactInput, InteractionType } from '@/types/contact';
import { contactsService } from './api';

export const contactKeys = {
  all: ['contacts'] as const,
  list: (filters: ContactFilters) => [...contactKeys.all, 'list', filters] as const,
  tags: (organizationId?: string) => [...contactKeys.all, 'tags', organizationId ?? null] as const,
  detail: (contactId: string) => [...contactKeys.all, 'detail', contactId] as const,
  dueReminders: () => [...contactKeys.all, 'reminders', 'due'] as const,
};

export const contactsListQuery = (filters: ContactFilters) =>
  queryOptions({
    queryKey: contactKeys.list(filters),
    queryFn: () => contactsService.list(filters),
    // Garde les résultats affichés pendant la recherche suivante (pas de clignotement).
    placeholderData: keepPreviousData,
  });

export const contactTagsQuery = (organizationId?: string) =>
  queryOptions({
    queryKey: contactKeys.tags(organizationId),
    queryFn: () => contactsService.tags(organizationId),
  });

export const contactQuery = (contactId: string) =>
  queryOptions({
    queryKey: contactKeys.detail(contactId),
    queryFn: () => contactsService.get(contactId),
  });

export const dueRemindersQuery = () =>
  queryOptions({
    queryKey: contactKeys.dueReminders(),
    queryFn: () => contactsService.dueReminders(),
  });

export function useCompleteReminder() {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: (reminderId: string) => contactsService.setReminderDone(reminderId, true),
    onSuccess: invalidate,
  });
}

function useInvalidateContacts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: contactKeys.all });
}

export function useSaveContact(contactId?: string) {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: (input: ContactInput) =>
      contactId ? contactsService.update(contactId, input) : contactsService.create(input),
    onSuccess: invalidate,
  });
}

export function useEraseContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contactId: string) => contactsService.erase(contactId),
    onSuccess: (_, contactId) => {
      queryClient.removeQueries({ queryKey: contactKeys.detail(contactId) });
      return queryClient.invalidateQueries({ queryKey: contactKeys.all });
    },
  });
}

/** Notes, interactions et rappels d'un contact. */
export function useContactActivity(contactId: string) {
  const invalidate = useInvalidateContacts();
  const options = { onSuccess: invalidate };
  return {
    addNote: useMutation({
      mutationFn: (body: string) => contactsService.addNote(contactId, body),
      ...options,
    }),
    deleteNote: useMutation({
      mutationFn: (noteId: string) => contactsService.deleteNote(contactId, noteId),
      ...options,
    }),
    addInteraction: useMutation({
      mutationFn: (input: {
        type: InteractionType;
        occurredAt?: string | undefined;
        summary?: string | undefined;
      }) => contactsService.addInteraction(contactId, input),
      ...options,
    }),
    addReminder: useMutation({
      mutationFn: (input: { title: string; dueAt: string }) =>
        contactsService.addReminder(contactId, input),
      ...options,
    }),
    setReminderDone: useMutation({
      mutationFn: ({ reminderId, done }: { reminderId: string; done: boolean }) =>
        contactsService.setReminderDone(reminderId, done),
      ...options,
    }),
  };
}
