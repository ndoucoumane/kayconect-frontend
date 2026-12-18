import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Download, Inbox, Search, UserPlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { isDemoMode } from '@/features/auth/api';
import { contactsService } from '@/features/contacts/api';
import { ContactAvatar } from '@/features/contacts/components/ContactAvatar';
import { ContactFormDialog } from '@/features/contacts/components/ContactFormDialog';
import { categoryLabels, contactName, leadStatusMeta } from '@/features/contacts/contact-labels';
import { contactsListQuery, contactTagsQuery } from '@/features/contacts/queries';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { saveBlob } from '@/lib/download';
import { formatLongDate } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { ContactCategory, ContactFilters, LeadStatus } from '@/types/contact';
import type { Organization } from '@/types/organization';

const PAGE_SIZE = 20;

/** Fiche d'un contact, personnel ou d'entreprise. */
const contactPath = (contactId: string) => `${routes.appContacts}/${encodeURIComponent(contactId)}`;

/** Filtres de la liste, conservés dans l'adresse (partageables, retour arrière). */
function useContactFilters(organizationId?: string) {
  const [params, setParams] = useSearchParams();
  const filters: ContactFilters = {
    organizationId,
    q: params.get('q') ?? undefined,
    tag: params.get('tag') ?? undefined,
    category: (params.get('categorie') as ContactCategory | null) ?? undefined,
    status: (params.get('etape') as LeadStatus | null) ?? undefined,
    page: Number(params.get('page') ?? '0') || 0,
    size: PAGE_SIZE,
  };
  function update(patch: Record<string, string | undefined>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(patch)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        if (!('page' in patch)) next.delete('page');
        return next;
      },
      { replace: true },
    );
  }
  return { filters, update };
}

type ContactsPageProps = {
  /** Contacts d'entreprise de cette organisation ; absent : contacts personnels. */
  organization?: Organization | undefined;
  /** Ajout de contacts permis (organisation : CONTACTS_COLLECT et organisation active). */
  canCollect?: boolean;
};

export function ContactsPage({ organization, canCollect = true }: ContactsPageProps = {}) {
  const navigate = useNavigate();
  const organizationId = organization?.id;
  const { filters, update } = useContactFilters(organizationId);
  const [search, setSearch] = useState(filters.q ?? '');
  const debounced = useDebouncedValue(search, 300);
  const [formOpen, setFormOpen] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const tags = useQuery(contactTagsQuery(organizationId));
  const list = useQuery(contactsListQuery(filters));

  // La recherche saisie alimente l'adresse après une courte pause.
  useEffect(() => {
    if ((debounced || undefined) !== filters.q) update({ q: debounced || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seule la valeur saisie déclenche la mise à jour
  }, [debounced]);

  const hasFilters = Boolean(filters.q || filters.tag || filters.category || filters.status);
  const page = list.data;

  async function exportContacts(format: 'csv' | 'vcf') {
    setExportError(null);
    try {
      const { blob, filename } = await contactsService.export(format, organizationId);
      saveBlob(blob, filename);
    } catch (error) {
      setExportError(toApiError(error).message);
    }
  }

  const addButton = canCollect && (
    <Button onClick={() => setFormOpen(true)}>
      <UserPlus aria-hidden="true" />
      Ajouter un contact
    </Button>
  );

  return (
    <div className="flex flex-col gap-8">
      <title>{`Contacts${organization ? ` — ${organization.name}` : ''} — ${brand.name}`}</title>
      <header className="flex flex-wrap items-end justify-between gap-4">
        {organization ? (
          <div className="flex flex-col gap-1">
            <h2 className="text-title-sm text-ink">Contacts de l’entreprise</h2>
            <p className="text-sm text-steel-600">
              Les contacts collectés au nom de {organization.name}. Selon votre rôle, vous voyez
              tous les contacts de l’entreprise ou ceux que vous avez collectés.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Eyebrow>Contacts</Eyebrow>
            <Heading as="h1" size="lg">
              Vos contacts professionnels
            </Heading>
            <p className="text-fg-muted">
              Les personnes rencontrées et celles qui vous ont laissé leurs coordonnées via votre
              carte.
            </p>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <DropdownMenu
            label="Exporter les contacts"
            triggerClassName="border-line hover:bg-mist flex h-11 items-center gap-2 rounded-lg border bg-white px-4 text-[0.9375rem] font-semibold transition-colors"
            trigger={
              <>
                <Download aria-hidden="true" className="size-[1.125rem]" />
                Exporter
              </>
            }
            items={[
              { label: 'Tableur (CSV)', onSelect: () => void exportContacts('csv') },
              { label: 'Fiches contact (vCard)', onSelect: () => void exportContacts('vcf') },
            ]}
          />
          {addButton}
        </div>
      </header>

      {exportError && <Alert tone="danger">{exportError}</Alert>}
      {isDemoMode && (
        <Badge tone="warning" className="self-start">
          Contacts de démonstration
        </Badge>
      )}

      <search className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            aria-label="Rechercher un contact"
            placeholder="Nom, entreprise ou email"
            leadingIcon={<Search />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-[34rem]">
          <Select
            aria-label="Filtrer par tag"
            value={filters.tag ?? ''}
            onChange={(event) => update({ tag: event.target.value || undefined })}
          >
            <option value="">Tous les tags</option>
            {(tags.data ?? []).map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filtrer par catégorie"
            value={filters.category ?? ''}
            onChange={(event) => update({ categorie: event.target.value || undefined })}
          >
            <option value="">Catégories</option>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filtrer par étape"
            value={filters.status ?? ''}
            onChange={(event) => update({ etape: event.target.value || undefined })}
          >
            <option value="">Étapes</option>
            {Object.entries(leadStatusMeta).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </Select>
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('');
              update({ q: undefined, tag: undefined, categorie: undefined, etape: undefined });
            }}
          >
            <X aria-hidden="true" />
            Effacer les filtres
          </Button>
        )}
      </search>

      {list.isError ? (
        <ErrorState
          title="Vos contacts n’ont pas pu être chargés"
          onRetry={() => void list.refetch()}
        />
      ) : !page ? (
        <div aria-busy="true" className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : page.totalElements === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={<Search />}
            title="Aucun contact ne correspond"
            description="Modifiez la recherche ou les filtres."
            className="bg-white"
          />
        ) : (
          <EmptyState
            icon={<Inbox />}
            title="Aucun contact pour le moment"
            description={
              organization
                ? 'Les contacts enregistrés au nom de l’entreprise apparaîtront ici.'
                : 'Ajoutez les personnes que vous rencontrez, ou laissez vos visiteurs vous transmettre leurs coordonnées depuis votre carte publique.'
            }
            action={addButton || undefined}
            className="bg-white"
          />
        )
      ) : (
        <section
          aria-labelledby="resultats"
          aria-busy={list.isFetching || undefined}
          className="flex flex-col gap-4"
        >
          <p id="resultats" className="text-sm text-steel-600" aria-live="polite">
            {page.totalElements} contact{page.totalElements > 1 ? 's' : ''}
            {hasFilters ? ' correspondant aux filtres' : ''}
          </p>

          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Liste des contacts</caption>
              <thead className="bg-mist text-steel-600">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Nom
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Entreprise
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Suivi
                  </th>
                  <th scope="col" className="hidden px-5 py-3 font-semibold xl:table-cell">
                    Tags
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Ajouté le
                  </th>
                </tr>
              </thead>
              <tbody>
                {page.content.map((contact) => (
                  <tr
                    key={contact.id}
                    onClick={() => navigate(contactPath(contact.id))}
                    className="cursor-pointer border-t border-line transition-colors hover:bg-mist/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <ContactAvatar contact={contact} className="size-9 text-xs" />
                        <div className="min-w-0">
                          <Link
                            to={contactPath(contact.id)}
                            className="rounded-sm font-semibold text-ink focus-ring hover:underline"
                            onClick={(event) => event.stopPropagation()}
                          >
                            {contactName(contact)}
                          </Link>
                          {contact.jobTitle && (
                            <p className="truncate text-steel-600">{contact.jobTitle}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-ink">{contact.company ?? '—'}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone={leadStatusMeta[contact.leadStatus].tone}>
                          {leadStatusMeta[contact.leadStatus].label}
                        </Badge>
                        <Badge>{categoryLabels[contact.category]}</Badge>
                      </div>
                    </td>
                    <td className="hidden px-5 py-3.5 text-steel-600 xl:table-cell">
                      {contact.tags.join(', ') || '—'}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-steel-600">
                      {formatLongDate(contact.createdAt)}
                      {contact.source === 'CARD_FORM' && (
                        <span className="block text-xs font-semibold text-brand-700">
                          Via votre carte
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="flex flex-col gap-3 md:hidden">
            {page.content.map((contact) => (
              <li key={contact.id}>
                <Link
                  to={contactPath(contact.id)}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 focus-ring"
                >
                  <ContactAvatar contact={contact} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">
                      {contactName(contact)}
                    </span>
                    <span className="block truncate text-sm text-steel-600">
                      {[contact.jobTitle, contact.company].filter(Boolean).join(' · ') ||
                        contact.email ||
                        contact.phone}
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge tone={leadStatusMeta[contact.leadStatus].tone}>
                        {leadStatusMeta[contact.leadStatus].label}
                      </Badge>
                      {contact.source === 'CARD_FORM' && (
                        <Badge tone="brand">Via votre carte</Badge>
                      )}
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-steel-400" />
                </Link>
              </li>
            ))}
          </ul>

          {page.totalPages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={page.page === 0}
                onClick={() => update({ page: String(page.page - 1) })}
              >
                <ChevronLeft aria-hidden="true" />
                Précédent
              </Button>
              <p className="text-sm text-steel-600">
                Page {page.page + 1} sur {page.totalPages}
              </p>
              <Button
                variant="secondary"
                size="sm"
                disabled={page.page + 1 >= page.totalPages}
                onClick={() => update({ page: String(page.page + 1) })}
              >
                Suivant
                <ChevronRight aria-hidden="true" />
              </Button>
            </nav>
          )}
        </section>
      )}

      {formOpen && (
        <ContactFormDialog
          open
          onClose={() => setFormOpen(false)}
          organizationId={organizationId}
          onSaved={(contact) => {
            setFormOpen(false);
            navigate(contactPath(contact.id));
          }}
        />
      )}
    </div>
  );
}
