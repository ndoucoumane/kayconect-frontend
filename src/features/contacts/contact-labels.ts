import type { BadgeTone } from '@/components/ui/Badge';
import type { Contact, ContactCategory, InteractionType, LeadStatus } from '@/types/contact';

export const categoryLabels: Record<ContactCategory, string> = {
  PROSPECT: 'Prospect',
  CLIENT: 'Client',
  PARTNER: 'Partenaire',
  SUPPLIER: 'Fournisseur',
  OTHER: 'Autre',
};

export const leadStatusMeta: Record<LeadStatus, { label: string; tone: BadgeTone }> = {
  NEW: { label: 'Nouveau', tone: 'brand' },
  CONTACTED: { label: 'Contacté', tone: 'neutral' },
  QUALIFIED: { label: 'Qualifié', tone: 'neutral' },
  PROPOSAL: { label: 'Proposition', tone: 'warning' },
  WON: { label: 'Gagné', tone: 'success' },
  LOST: { label: 'Perdu', tone: 'muted' },
};

export const interactionLabels: Record<InteractionType, string> = {
  CALL: 'Appel',
  EMAIL: 'Email',
  MEETING: 'Rendez-vous',
  WHATSAPP: 'WhatsApp',
  MESSAGE: 'Message',
  OTHER: 'Autre',
};

/** Nom affiché : prénom + nom, à défaut l'entreprise. */
export function contactName(contact: Pick<Contact, 'firstName' | 'lastName' | 'company'>) {
  const name = [contact.firstName, contact.lastName].filter(Boolean).join(' ');
  return name || contact.company || 'Contact sans nom';
}

export function contactInitials(contact: Pick<Contact, 'firstName' | 'lastName' | 'company'>) {
  const source = [contact.firstName, contact.lastName].filter(Boolean);
  const letters =
    source.length > 0
      ? source.map((part) => part!.charAt(0))
      : [(contact.company ?? '?').charAt(0)];
  return letters.join('').slice(0, 2).toUpperCase();
}
