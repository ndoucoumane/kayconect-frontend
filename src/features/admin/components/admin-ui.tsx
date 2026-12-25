import { ChevronLeft, ChevronRight, Inbox, Search } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { Textarea } from '@/components/ui/Textarea';
import { cn } from '@/lib/cn';
import { toApiError } from '@/services/api/api-error';
import type { Page } from '@/types/common';

/** Bloc de contenu d'une page d'administration. */
export function AdminPanel({
  id,
  title,
  description,
  action,
  children,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        'flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id={id} className="text-title-sm text-ink">
            {title}
          </h2>
          {description && <p className="text-sm text-fg-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Champ de recherche validé par Entrée. */
export function SearchField({
  label,
  placeholder,
  initial,
  onSearch,
}: {
  label: string;
  placeholder: string;
  initial: string | undefined;
  onSearch: (value: string | undefined) => void;
}) {
  const [value, setValue] = useState(initial ?? '');
  return (
    <form
      role="search"
      aria-label={label}
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value.trim() || undefined);
      }}
    >
      <Input
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        leadingIcon={<Search />}
      />
    </form>
  );
}

/** Barre de filtres d'une liste. */
export function AdminFilters({ children }: { children: ReactNode }) {
  return <search className="flex flex-wrap items-end gap-3 [&>*]:min-w-44">{children}</search>;
}

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

/** Tableau d'administration, défilant horizontalement sur petit écran. */
export function AdminTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  rowClassName,
  equalColumns = false,
}: {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Classes d'une ligne selon son contenu (ex. mise en évidence). */
  rowClassName?: (row: T) => string | undefined;
  /** Colonnes de largeur égale (sinon, largeur selon le contenu). */
  equalColumns?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table
        className={cn('w-full min-w-[720px] text-left text-sm', equalColumns && 'table-fixed')}
      >
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-mist text-steel-600">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn('px-4 py-3 font-semibold whitespace-nowrap', column.className)}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className={cn('border-t border-line align-top', rowClassName?.(row))}
            >
              {columns.map((column) => (
                <td key={column.header} className={cn('px-4 py-3', column.className)}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({
  page,
  onChange,
}: {
  page: Pick<Page<unknown>, 'page' | 'totalPages'>;
  onChange: (page: number) => void;
}) {
  if (page.totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
      <Button
        variant="secondary"
        size="sm"
        disabled={page.page === 0}
        onClick={() => onChange(page.page - 1)}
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
        onClick={() => onChange(page.page + 1)}
      >
        Suivant
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  );
}

/**
 * États d'une liste paginée : chargement, erreur, vide ; sinon le nombre de résultats, le contenu
 * et la pagination.
 */
export function PagedList<T>({
  query,
  label,
  emptyTitle,
  emptyDescription,
  onPage,
  children,
}: {
  query: {
    data?: Page<T> | undefined;
    isError: boolean;
    isFetching: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  /** Nom des éléments, au singulier puis au pluriel. */
  label: [string, string];
  emptyTitle: string;
  emptyDescription?: string;
  onPage: (page: number) => void;
  children: (rows: T[]) => ReactNode;
}) {
  if (query.isError) {
    return (
      <ErrorState
        title="La liste n’a pas pu être chargée"
        description={toApiError(query.error).message}
        onRetry={() => void query.refetch()}
      />
    );
  }
  if (!query.data) {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-12 rounded-lg" />
        ))}
      </div>
    );
  }
  const page = query.data;
  if (page.totalElements === 0) {
    return (
      <EmptyState
        icon={<Inbox />}
        title={emptyTitle}
        description={emptyDescription}
        className="bg-white"
      />
    );
  }
  return (
    <div aria-busy={query.isFetching || undefined} className="flex flex-col gap-4">
      <p className="text-sm text-steel-600" aria-live="polite">
        {page.totalElements} {page.totalElements > 1 ? label[1] : label[0]}
      </p>
      {children(page.content)}
      <Pagination page={page} onChange={onPage} />
    </div>
  );
}

/**
 * Confirmation d'une action d'administration, avec un motif facultatif conservé au journal d'audit
 * et, si besoin, des champs propres à l'action.
 */
export function ActionDialog({
  title,
  description,
  confirmLabel,
  tone = 'default',
  withReason = true,
  reasonLabel = 'Motif',
  extra,
  onConfirm,
  onClose,
  pending,
  error,
}: {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  tone?: 'default' | 'danger';
  withReason?: boolean;
  reasonLabel?: string;
  extra?: ReactNode;
  onConfirm: (reason: string | undefined) => void;
  onClose: () => void;
  pending: boolean;
  error: unknown;
}) {
  const [reason, setReason] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm(reason.trim() || undefined);
  };
  return (
    <Dialog
      open
      onClose={onClose}
      title={title}
      description={description}
      size="md"
      dismissible={!pending}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        {Boolean(error) && <Alert tone="danger">{toApiError(error).message}</Alert>}
        {extra}
        {withReason && (
          <FormField label={reasonLabel} optional hint="Conservé dans le journal d’audit.">
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                maxLength={300}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            )}
          </FormField>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Annuler
          </Button>
          <Button
            type="submit"
            variant={tone === 'danger' ? 'danger' : 'primary'}
            loading={pending}
          >
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Ligne libellé / valeur d'une fiche. */
export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-semibold tracking-wide text-steel-600 uppercase">{label}</dt>
      <dd className="text-sm text-ink">{children ?? '—'}</dd>
    </div>
  );
}

/** Identifiant technique raccourci, complet au survol. */
export function ShortId({ id }: { id?: string | undefined }) {
  if (!id) return <>—</>;
  return (
    <code title={id} className="text-xs text-steel-600">
      {id.slice(0, 8)}
    </code>
  );
}
