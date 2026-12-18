import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Globe,
  Mail,
  MapPin,
  MessageCircleMore,
  PencilLine,
  Phone,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/button-variants';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { countries } from '@/constants/countries';
import { routes } from '@/constants/routes';
import { ContactActivity } from '@/features/contacts/components/ContactActivity';
import { ContactAvatar } from '@/features/contacts/components/ContactAvatar';
import { ContactFormDialog } from '@/features/contacts/components/ContactFormDialog';
import { categoryLabels, contactName, leadStatusMeta } from '@/features/contacts/contact-labels';
import { contactQuery, useEraseContact } from '@/features/contacts/queries';
import { formatLongDate, formatPhone } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { ContactDetail } from '@/types/contact';

function Detail({ detail }: { detail: ContactDetail }) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirmErase, setConfirmErase] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [eraseError, setEraseError] = useState<string | null>(null);
  const erase = useEraseContact();
  const { contact } = detail;
  const name = contactName(contact);
  const country = countries.find((item) => item.code === detail.countryCode)?.name;
  const place = [detail.city, country].filter(Boolean).join(', ');
  // Un contact d'entreprise revient à la liste de son organisation.
  const listPath = contact.organizationId
    ? `${routes.appOrganization(contact.organizationId)}/contacts`
    : routes.appContacts;

  return (
    <div className="flex flex-col gap-8">
      <title>{`${name} — Contacts — ${brand.name}`}</title>
      <Link
        to={listPath}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Contacts
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <ContactAvatar contact={contact} className="size-16 text-lg" />
          <div className="min-w-0">
            <Heading as="h1" size="lg" className="truncate">
              {name}
            </Heading>
            {(contact.jobTitle || (contact.company && name !== contact.company)) && (
              <p className="mt-1 text-fg-muted">
                {[contact.jobTitle, name !== contact.company ? contact.company : undefined]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone={leadStatusMeta[contact.leadStatus].tone}>
                {leadStatusMeta[contact.leadStatus].label}
              </Badge>
              <Badge>{categoryLabels[contact.category]}</Badge>
              {contact.source === 'CARD_FORM' && <Badge tone="brand">Via votre carte</Badge>}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {contact.phone && (
            <a
              href={`tel:${contact.phone}`}
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              <Phone aria-hidden="true" />
              Appeler
            </a>
          )}
          {contact.phone && (
            <a
              href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              <SocialIcon network="whatsapp" />
              WhatsApp
            </a>
          )}
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              <Mail aria-hidden="true" />
              Écrire
            </a>
          )}
          <Button size="sm" onClick={() => setEditing(true)}>
            <PencilLine aria-hidden="true" />
            Modifier
          </Button>
        </div>
      </header>

      {notice && <Alert tone="success">{notice}</Alert>}
      {eraseError && <Alert tone="danger">{eraseError}</Alert>}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:grid-rows-[auto_1fr]">
        {/* Mobile : coordonnées, activité, puis consentement et effacement. Desktop : deux colonnes. */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-1">
          <section
            aria-labelledby="coordonnees"
            className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6"
          >
            <h2 id="coordonnees" className="text-title-sm text-ink">
              Coordonnées
            </h2>
            <ul className="flex flex-col gap-3 text-sm">
              {contact.email && (
                <li className="flex min-w-0 items-center gap-3">
                  <Mail aria-hidden="true" className="size-4 shrink-0 text-steel-600" />
                  <a href={`mailto:${contact.email}`} className="truncate text-ink hover:underline">
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.phone && (
                <li className="flex items-center gap-3">
                  <Phone aria-hidden="true" className="size-4 shrink-0 text-steel-600" />
                  <a href={`tel:${contact.phone}`} className="text-ink hover:underline">
                    {formatPhone(contact.phone)}
                  </a>
                </li>
              )}
              {detail.website && (
                <li className="flex min-w-0 items-center gap-3">
                  <Globe aria-hidden="true" className="size-4 shrink-0 text-steel-600" />
                  <a
                    href={detail.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-ink hover:underline"
                  >
                    {detail.website.replace(/^https?:\/\/(www\.)?/, '')}
                  </a>
                </li>
              )}
              {place && (
                <li className="flex items-center gap-3">
                  <MapPin aria-hidden="true" className="size-4 shrink-0 text-steel-600" />
                  <span className="text-ink">{place}</span>
                </li>
              )}
            </ul>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-line pt-4 text-sm">
              <dt className="text-steel-600">Ajouté le</dt>
              <dd className="text-ink">{formatLongDate(contact.createdAt)}</dd>
              {detail.metOn && (
                <>
                  <dt className="text-steel-600">Rencontré le</dt>
                  <dd className="text-ink">{formatLongDate(detail.metOn)}</dd>
                </>
              )}
              {detail.metLocation && (
                <>
                  <dt className="text-steel-600">Lieu</dt>
                  <dd className="text-ink">{detail.metLocation}</dd>
                </>
              )}
              <dt className="text-steel-600">Tags</dt>
              <dd className="flex flex-wrap gap-1.5">
                {contact.tags.length > 0 ? (
                  contact.tags.map((tag) => (
                    <Badge key={tag} tone="brand">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-steel-600">Aucun</span>
                )}
              </dd>
            </dl>
          </section>

          {detail.message && (
            <section
              aria-labelledby="message"
              className="flex flex-col gap-2 rounded-2xl border border-brand-100 bg-brand-50 p-5 sm:p-6"
            >
              <h2 id="message" className="flex items-center gap-2 font-bold text-brand-800">
                <MessageCircleMore aria-hidden="true" className="size-5" />
                Message laissé via votre carte
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-line text-brand-800">
                {detail.message}
              </p>
            </section>
          )}
        </div>
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ContactActivity detail={detail} />
        </div>
        <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-2">
          <section
            aria-labelledby="consentement"
            className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5 sm:p-6"
          >
            <h2 id="consentement" className="flex items-center gap-2 text-title-sm text-ink">
              <ShieldCheck aria-hidden="true" className="size-5 text-brand-600" />
              Consentement
            </h2>
            {contact.consent.given ? (
              <p className="text-sm leading-relaxed text-steel-600">
                {contact.consent.origin === 'FORM'
                  ? 'Donné par la personne via le formulaire de votre carte'
                  : 'Recueilli de vive voix et déclaré par vous'}
                {contact.consent.givenAt && ` le ${formatLongDate(contact.consent.givenAt)}`}.{' '}
                {contact.consent.marketing
                  ? 'Elle accepte vos communications commerciales.'
                  : 'Elle n’a pas accepté de communications commerciales.'}
              </p>
            ) : (
              <p className="text-sm text-warning-700">
                Aucun consentement enregistré pour ce contact.
              </p>
            )}
          </section>

          <section
            aria-labelledby="effacement"
            className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6"
          >
            <h2 id="effacement" className="text-title-sm text-ink">
              Effacer ce contact
            </h2>
            <p className="text-sm text-steel-600">
              À la demande de la personne, ou si vous n’en avez plus besoin : le contact, ses notes,
              son historique et vos rappels sont supprimés définitivement.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="self-start text-danger-700"
              onClick={() => setConfirmErase(true)}
            >
              <Trash2 aria-hidden="true" />
              Effacer définitivement
            </Button>
          </section>
        </div>
      </div>

      {editing && (
        <ContactFormDialog
          open
          detail={detail}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            setNotice('Contact mis à jour.');
          }}
        />
      )}
      <ConfirmDialog
        open={confirmErase}
        onClose={() => setConfirmErase(false)}
        onConfirm={() =>
          erase.mutate(contact.id, {
            onSuccess: () => navigate(listPath, { replace: true }),
            onError: (error) => {
              setConfirmErase(false);
              setNotice(null);
              setEraseError(toApiError(error).message);
            },
          })
        }
        pending={erase.isPending}
        tone="danger"
        title={`Effacer ${name} ?`}
        description="Cette action est définitive : le contact, ses notes, son historique et vos rappels seront supprimés."
        confirmLabel="Effacer définitivement"
      />
    </div>
  );
}

export function ContactDetailPage() {
  const { contactId = '' } = useParams();
  const detail = useQuery(contactQuery(contactId));

  if (detail.isError) {
    const notFound = toApiError(detail.error).status === 404;
    return (
      <ErrorState
        title={notFound ? 'Contact introuvable' : 'Le contact n’a pas pu être chargé'}
        description={notFound ? 'Il a peut-être été effacé.' : undefined}
        onRetry={notFound ? undefined : () => void detail.refetch()}
      />
    );
  }
  if (!detail.data) {
    return (
      <div aria-busy="true" className="flex flex-col gap-6">
        <Skeleton className="h-20 w-80" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  return <Detail detail={detail.data} />;
}
