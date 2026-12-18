import { useQuery } from '@tanstack/react-query';
import { FolderTree, Plus, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { can } from '@/features/organizations/permissions';
import {
  unitsQuery,
  useCreateUnit,
  useDeleteUnit,
  useUpdateUnit,
} from '@/features/organizations/queries';
import { toApiError } from '@/services/api/api-error';
import type { Unit, UnitType } from '@/types/organization';
import { useOrganization } from '@/features/organizations/organization-context';

function UnitDialog({
  orgId,
  unit,
  departments,
  onClose,
}: {
  orgId: string;
  unit?: Unit | undefined;
  departments: Unit[];
  onClose: () => void;
}) {
  const create = useCreateUnit(orgId);
  const update = useUpdateUnit(orgId);
  const [type, setType] = useState<UnitType>(unit?.type ?? 'DEPARTMENT');
  const [name, setName] = useState(unit?.name ?? '');
  const [description, setDescription] = useState(unit?.description ?? '');
  const [parentId, setParentId] = useState(unit?.parentId ?? '');
  const [nameError, setNameError] = useState<string | null>(null);
  const mutation = unit ? update : create;

  const save = () => {
    if (!name.trim()) {
      setNameError('Indiquez un nom.');
      return;
    }
    const input = {
      type,
      name: name.trim(),
      description: description.trim() || undefined,
      parentId: type === 'TEAM' ? parentId || undefined : undefined,
    };
    if (unit) update.mutate({ unitId: unit.id, input }, { onSuccess: onClose });
    else create.mutate(input, { onSuccess: onClose });
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={unit ? `Modifier « ${unit.name} »` : 'Nouveau service'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button loading={mutation.isPending} onClick={save}>
            Enregistrer
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {mutation.isError && <Alert tone="danger">{toApiError(mutation.error).message}</Alert>}
        {!unit && (
          <SegmentedControl
            label="Type"
            options={[
              { value: 'DEPARTMENT', label: 'Département' },
              { value: 'TEAM', label: 'Équipe' },
            ]}
            value={type}
            onChange={setType}
            size="sm"
          />
        )}
        <FormField label="Nom" required error={nameError ?? undefined}>
          {(field) => (
            <Input
              {...field}
              value={name}
              maxLength={100}
              placeholder={type === 'DEPARTMENT' ? 'Commercial' : 'Ventes Dakar'}
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </FormField>
        <FormField label="Description" optional>
          {(field) => (
            <Input
              {...field}
              value={description}
              maxLength={500}
              onChange={(event) => setDescription(event.target.value)}
            />
          )}
        </FormField>
        {type === 'TEAM' && (
          <FormField label="Département" optional>
            {(field) => (
              <Select
                {...field}
                value={parentId}
                onChange={(event) => setParentId(event.target.value)}
              >
                <option value="">Aucun</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        )}
      </div>
    </Dialog>
  );
}

/** Départements et équipes de l'organisation. */
export function OrganizationUnitsPage() {
  const { organization, readOnly } = useOrganization();
  const units = useQuery(unitsQuery(organization.id));
  const remove = useDeleteUnit(organization.id);
  const [editing, setEditing] = useState<Unit | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Unit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const manage = can(organization.myRole, 'TEAM_MANAGE') && !readOnly;

  if (units.isError)
    return (
      <ErrorState
        title="Les services n’ont pas pu être chargés"
        onRetry={() => void units.refetch()}
      />
    );
  if (!units.data) return <Skeleton className="h-40 rounded-2xl" />;

  const departments = units.data.filter((unit) => unit.type === 'DEPARTMENT');
  const teams = units.data.filter((unit) => unit.type === 'TEAM');
  const standalone = teams.filter(
    (team) => !departments.some((department) => department.id === team.parentId),
  );

  const row = (unit: Unit, nested = false) => (
    <li
      key={unit.id}
      className={
        nested
          ? 'flex flex-wrap items-center gap-3 py-2.5 pl-8'
          : 'flex flex-wrap items-center gap-3 py-3'
      }
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        {unit.type === 'DEPARTMENT' ? (
          <FolderTree aria-hidden="true" className="size-4" />
        ) : (
          <UsersRound aria-hidden="true" className="size-4" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">
          {unit.name}
          <span className="font-normal text-steel-600">
            {' '}
            · {unit.type === 'DEPARTMENT' ? 'Département' : 'Équipe'}
          </span>
        </span>
        {unit.description && (
          <span className="block text-sm text-steel-600">{unit.description}</span>
        )}
      </span>
      {manage && (
        <>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Modifier ${unit.name}`}
            onClick={() => setEditing(unit)}
          >
            Modifier
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger-700"
            aria-label={`Supprimer ${unit.name}`}
            onClick={() => setDeleting(unit)}
          >
            Supprimer
          </Button>
        </>
      )}
    </li>
  );

  return (
    <section
      aria-labelledby="services"
      className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="services" className="text-title-sm text-ink">
            Départements et équipes
          </h2>
          <p className="mt-1 text-sm text-steel-600">
            Organisez vos collaborateurs ; l’affectation se fait dans l’onglet Membres.
          </p>
        </div>
        {manage && (
          <Button size="sm" onClick={() => setEditing('new')}>
            <Plus aria-hidden="true" />
            Nouveau service
          </Button>
        )}
      </div>
      {error && <Alert tone="danger">{error}</Alert>}
      {units.data.length === 0 ? (
        <EmptyState
          icon={<FolderTree />}
          title="Aucun service"
          description="Créez des départements (Commercial, Technique…) et des équipes pour organiser vos collaborateurs."
        />
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {departments.map((department) => (
            <li key={department.id}>
              <ul>
                {row(department)}
                {teams
                  .filter((team) => team.parentId === department.id)
                  .map((team) => row(team, true))}
              </ul>
            </li>
          ))}
          {standalone.map((team) => row(team))}
        </ul>
      )}

      {editing && (
        <UnitDialog
          orgId={organization.id}
          unit={editing === 'new' ? undefined : editing}
          departments={departments}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
            onError: (failure) => {
              setDeleting(null);
              setError(toApiError(failure).message);
            },
          })
        }
        pending={remove.isPending}
        tone="danger"
        title={`Supprimer « ${deleting?.name ?? ''} » ?`}
        description="Les collaborateurs affectés n’y seront plus rattachés. Un département doit être vide d’équipes."
        confirmLabel="Supprimer"
      />
    </section>
  );
}
