import { USE_API } from '@/config/env';
import { contactsApi } from './contacts-api';
import { contactsMock } from './contacts-mock';
import type { ContactsService } from './contacts-service';

export const contactsService: ContactsService = USE_API ? contactsApi : contactsMock;
