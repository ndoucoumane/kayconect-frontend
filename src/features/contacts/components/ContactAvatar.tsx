import { cn } from '@/lib/cn';
import type { Contact } from '@/types/contact';
import { contactInitials } from '../contact-labels';

export function ContactAvatar({ contact, className }: { contact: Contact; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700',
        className,
      )}
    >
      {contactInitials(contact)}
    </span>
  );
}
