import { zodResolver } from '@hookform/resolvers/zod';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Textarea } from '@/components/ui/Textarea';
import { applyServerErrors } from '@/lib/form-errors';
import { toApiError } from '@/services/api/api-error';
import {
  profileLinkFormSchema,
  type ProfileLinkFormInput,
  type ProfileLinkFormValues,
} from '@/schemas/profile';
import type { ProfileLink } from '@/types/profile';
import { useProfileLinks } from '../queries';
import { VisibilityToggle } from './VisibilityToggle';

const typeOptions = [
  { value: 'LINK' as const, label: 'Lien professionnel' },
  { value: 'PORTFOLIO' as const, label: 'Réalisation (portfolio)' },
];

function LinkDialog({
  profileId,
  link,
  onClose,
}: {
  profileId: string;
  link: ProfileLink | 'new';
  onClose: () => void;
}) {
  const { save } = useProfileLinks(profileId);
  const editing = link !== 'new';
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileLinkFormInput, unknown, ProfileLinkFormValues>({
    resolver: zodResolver(profileLinkFormSchema),
    defaultValues: editing
      ? {
          type: link.type,
          label: link.label,
          url: link.url,
          description: link.description ?? '',
          visibility: link.visibility,
        }
      : { type: 'LINK', label: '', url: '', description: '', visibility: 'PUBLIC' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await save.mutateAsync({
        linkId: editing ? link.id : undefined,
        link: {
          ...values,
          description: values.description || undefined,
          position: editing ? link.position : undefined,
        },
      });
      onClose();
    } catch (error) {
      applyServerErrors(error, setError);
    }
  });

  return (
    <Dialog
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      title={editing ? 'Modifier le lien' : 'Ajouter un lien'}
      description="Rendez-vous, site d’entreprise, publication ou réalisation à présenter."
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <SegmentedControl
              label="Type de lien"
              options={typeOptions}
              value={field.value}
              onChange={field.onChange}
              size="sm"
            />
          )}
        />
        <FormField label="Titre" required error={errors.label?.message}>
          {(field) => <Input {...field} {...register('label')} placeholder="Prendre rendez-vous" />}
        </FormField>
        <FormField label="Adresse" required error={errors.url?.message}>
          {(field) => (
            <Input
              {...field}
              {...register('url')}
              type="url"
              inputMode="url"
              placeholder="https://"
            />
          )}
        </FormField>
        <FormField label="Description" optional error={errors.description?.message}>
          {(field) => <Textarea {...field} {...register('description')} rows={3} />}
        </FormField>
        <Controller
          control={control}
          name="visibility"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-ink">
                Visibilité sur la carte publique
              </span>
              <VisibilityToggle value={field.value} onChange={field.onChange} subject="ce lien" />
            </div>
          )}
        />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {editing ? 'Enregistrer le lien' : 'Ajouter le lien'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Liens professionnels et réalisations (portfolio) : enregistrés immédiatement. */
export function LinksManager({
  profileId,
  links,
  disabled,
}: {
  profileId: string;
  links: ProfileLink[];
  disabled?: boolean;
}) {
  const { remove } = useProfileLinks(profileId);
  const [editing, setEditing] = useState<ProfileLink | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ProfileLink | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sorted = [...links].sort((a, b) => a.position - b.position);

  return (
    <div className="flex flex-col gap-4">
      {sorted.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-5 text-center text-sm text-steel-600">
          Aucun lien pour le moment. Ajoutez par exemple un lien de prise de rendez-vous ou une
          réalisation.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {sorted.map((link) => (
            <li
              key={link.id}
              className="flex items-center gap-3 rounded-xl border border-line p-3.5"
            >
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                  <span className="truncate">{link.label}</span>
                  {link.type === 'PORTFOLIO' && <Badge tone="brand">Portfolio</Badge>}
                  {link.visibility === 'PRIVATE' && <Badge tone="muted">Masqué</Badge>}
                </p>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 truncate text-sm text-steel-600 hover:text-brand-600"
                >
                  <span className="truncate">{link.url.replace(/^https?:\/\//, '')}</span>
                  <ExternalLink aria-hidden="true" className="size-3 shrink-0" />
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Modifier « ${link.label} »`}
                disabled={disabled}
                onClick={() => setEditing(link)}
              >
                <Pencil aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Supprimer « ${link.label} »`}
                disabled={disabled}
                onClick={() => setDeleting(link)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {error && <Alert tone="danger">{error}</Alert>}
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        disabled={disabled}
        onClick={() => setEditing('new')}
      >
        <Plus aria-hidden="true" />
        Ajouter un lien
      </Button>

      {editing && (
        <LinkDialog profileId={profileId} link={editing} onClose={() => setEditing(null)} />
      )}
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
            onError: (cause) => {
              setError(toApiError(cause).message);
              setDeleting(null);
            },
          })
        }
        pending={remove.isPending}
        tone="danger"
        title="Supprimer ce lien ?"
        description={`« ${deleting?.label ?? ''} » ne sera plus affiché sur vos cartes.`}
        confirmLabel="Supprimer le lien"
      />
    </div>
  );
}
