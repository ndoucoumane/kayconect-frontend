import { useQuery } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { useAuth } from '@/features/auth/session/use-auth';
import { assignableRoles, can, roleMeta } from '@/features/organizations/permissions';
import {
  membersQuery,
  organizationInvitationsQuery,
  unitsQuery,
  useAssignUnits,
  useChangeRole,
  useInvite,
  useRemoveMember,
  useResendInvitation,
  useRevokeInvitation,
} from '@/features/organizations/queries';
import { formatLongDate } from '@/lib/format';
import { toApiError } from '@/services/api/api-error';
import type { InvitationStatus, Member, OrganizationRole, Unit } from '@/types/organization';
import { useOrganization } from '@/features/organizations/organization-context';

const invitationStatus: Record<InvitationStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'En attente', tone: 'warning' },
  ACCEPTED: { label: 'Acceptée', tone: 'success' },
  DECLINED: { label: 'Refusée', tone: 'muted' },
  REVOKED: { label: 'Révoquée', tone: 'muted' },
  EXPIRED: { label: 'Expirée', tone: 'muted' },
};

function UnitsDialog({
  orgId,
  member,
  units,
  onClose,
}: {
  orgId: string;
  member: Member;
  units: Unit[];
  onClose: () => void;
}) {
  const assign = useAssignUnits(orgId);
  const [departmentId, setDepartmentId] = useState(member.department?.id ?? '');
  const [teamIds, setTeamIds] = useState(member.teams.map((team) => team.id));
  const departments = units.filter((unit) => unit.type === 'DEPARTMENT');
  const teams = units.filter((unit) => unit.type === 'TEAM');
  return (
    <Dialog
      open
      onClose={onClose}
      title={`Affectation de ${member.firstName} ${member.lastName}`}
      description="Un département au plus, et autant d’équipes que nécessaire."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            loading={assign.isPending}
            onClick={() =>
              assign.mutate(
                {
                  membershipId: member.membershipId,
                  departmentId: departmentId || undefined,
                  teamIds,
                },
                { onSuccess: onClose },
              )
            }
          >
            Enregistrer
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {assign.isError && <Alert tone="danger">{toApiError(assign.error).message}</Alert>}
        <FormField label="Département">
          {(field) => (
            <Select
              {...field}
              value={departmentId}
              onChange={(event) => setDepartmentId(event.target.value)}
            >
              <option value="">Aucun</option>
              {departments.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-semibold text-fg">Équipes</legend>
          {teams.length === 0 && (
            <p className="text-sm text-steel-600">
              Aucune équipe : créez-en dans l’onglet Services.
            </p>
          )}
          {teams.map((team) => (
            <Checkbox
              key={team.id}
              label={team.name}
              checked={teamIds.includes(team.id)}
              onChange={(event) =>
                setTeamIds((current) =>
                  event.target.checked
                    ? [...current, team.id]
                    : current.filter((id) => id !== team.id),
                )
              }
            />
          ))}
        </fieldset>
      </div>
    </Dialog>
  );
}

function Members() {
  const { organization, readOnly } = useOrganization();
  const { account } = useAuth();
  const members = useQuery(membersQuery(organization.id));
  const units = useQuery(unitsQuery(organization.id));
  const changeRole = useChangeRole(organization.id);
  const remove = useRemoveMember(organization.id);
  const [editingUnits, setEditingUnits] = useState<Member | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [error, setError] = useState<string | null>(null);
  const manage = can(organization.myRole, 'MEMBER_MANAGE') && !readOnly;
  const teamManage = can(organization.myRole, 'TEAM_MANAGE') && !readOnly;
  const roles = assignableRoles(organization.myRole);

  if (members.isError)
    return (
      <ErrorState
        title="Les membres n’ont pas pu être chargés"
        onRetry={() => void members.refetch()}
      />
    );
  if (!members.data) return <Skeleton className="h-40 rounded-xl" />;

  return (
    <>
      {error && <Alert tone="danger">{error}</Alert>}
      <ul className="flex flex-col divide-y divide-line">
        {members.data.content.map((member) => {
          const self = member.userId === account?.id;
          const ownerLocked =
            member.role === 'ORGANIZATION_OWNER' &&
            !can(organization.myRole, 'MEMBER_MANAGE_OWNERS');
          return (
            <li key={member.membershipId} className="flex flex-wrap items-center gap-3 py-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-extrabold text-brand-700">
                {`${member.firstName[0] ?? ''}${member.lastName[0] ?? ''}`.toUpperCase()}
              </span>
              <span className="min-w-[12rem] flex-1">
                <span className="block font-semibold text-ink">
                  {member.firstName} {member.lastName}
                  {self && <span className="font-normal text-steel-600"> (vous)</span>}
                </span>
                <span className="block text-sm break-all text-steel-600">{member.email}</span>
                {(member.department || member.teams.length > 0) && (
                  <span className="mt-1 flex flex-wrap gap-1">
                    {member.department && <Badge tone="brand">{member.department.name}</Badge>}
                    {member.teams.map((team) => (
                      <Badge key={team.id}>{team.name}</Badge>
                    ))}
                  </span>
                )}
              </span>
              {manage && !ownerLocked ? (
                <Select
                  aria-label={`Rôle de ${member.firstName} ${member.lastName}`}
                  value={member.role}
                  disabled={changeRole.isPending}
                  onChange={(event) => {
                    setError(null);
                    changeRole.mutate(
                      {
                        membershipId: member.membershipId,
                        role: event.target.value as OrganizationRole,
                      },
                      { onError: (failure) => setError(toApiError(failure).message) },
                    );
                  }}
                  className="w-44"
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {roleMeta[role].label}
                    </option>
                  ))}
                </Select>
              ) : (
                <Badge tone={roleMeta[member.role].tone}>{roleMeta[member.role].label}</Badge>
              )}
              {teamManage && (
                <Button variant="ghost" size="sm" onClick={() => setEditingUnits(member)}>
                  Affecter
                </Button>
              )}
              {manage && !self && !ownerLocked && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger-700"
                  aria-label={`Retirer ${member.firstName} ${member.lastName}`}
                  onClick={() => setRemoving(member)}
                >
                  Retirer
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {editingUnits && (
        <UnitsDialog
          orgId={organization.id}
          member={editingUnits}
          units={units.data ?? []}
          onClose={() => setEditingUnits(null)}
        />
      )}
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() =>
          removing &&
          remove.mutate(removing.membershipId, {
            onSuccess: () => setRemoving(null),
            onError: (failure) => {
              setRemoving(null);
              setError(toApiError(failure).message);
            },
          })
        }
        pending={remove.isPending}
        tone="danger"
        title={`Retirer ${removing?.firstName ?? ''} ${removing?.lastName ?? ''} ?`}
        description="Ses cartes d’entreprise sont suspendues et retirées de son nom. Vous pourrez l’inviter de nouveau."
        confirmLabel="Retirer de l’organisation"
      />
    </>
  );
}

function Invitations() {
  const { organization, readOnly } = useOrganization();
  const invitations = useQuery(organizationInvitationsQuery(organization.id));
  const invite = useInvite(organization.id);
  const resend = useResendInvitation(organization.id);
  const revoke = useRevokeInvitation(organization.id);
  const roles = assignableRoles(organization.myRole);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<OrganizationRole>('MEMBER');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Saisissez une adresse email valide.');
      return;
    }
    setEmailError(null);
    invite.mutate(
      { email: email.trim(), role },
      {
        onSuccess: (created) => {
          setNotice(`Invitation envoyée à ${created.email}, valable 7 jours.`);
          setEmail('');
        },
        onError: (failure) => setError(toApiError(failure).message),
      },
    );
  };

  const act = (action: typeof resend, invitationId: string, message: string) => {
    setError(null);
    setNotice(null);
    action.mutate(invitationId, {
      onSuccess: () => setNotice(message),
      onError: (failure) => setError(toApiError(failure).message),
    });
  };

  return (
    <section
      aria-labelledby="invitations"
      className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7"
    >
      <div>
        <h2 id="invitations" className="text-title-sm text-ink">
          Invitations
        </h2>
        <p className="mt-1 text-sm text-steel-600">
          La personne reçoit un lien par email ; elle rejoint l’organisation avec le rôle choisi en
          l’acceptant depuis son compte KayConnect.
        </p>
      </div>
      {!readOnly && (
        <form
          onSubmit={submit}
          noValidate
          className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px_auto] sm:items-end"
        >
          <FormField label="Adresse email" error={emailError ?? undefined}>
            {(field) => (
              <Input
                {...field}
                type="email"
                value={email}
                placeholder="collaborateur@entreprise.sn"
                onChange={(event) => setEmail(event.target.value)}
              />
            )}
          </FormField>
          <FormField label="Rôle">
            {(field) => (
              <Select
                {...field}
                value={role}
                onChange={(event) => setRole(event.target.value as OrganizationRole)}
              >
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {roleMeta[item].label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
          <Button type="submit" loading={invite.isPending}>
            <Send aria-hidden="true" />
            Inviter
          </Button>
        </form>
      )}
      <p className="-mt-2 text-sm text-steel-600">{roleMeta[role].description}</p>
      {notice && <Alert tone="success">{notice}</Alert>}
      {error && <Alert tone="danger">{error}</Alert>}

      {invitations.isError ? (
        <ErrorState
          title="Les invitations n’ont pas pu être chargées"
          onRetry={() => void invitations.refetch()}
        />
      ) : !invitations.data ? (
        <Skeleton className="h-20 rounded-xl" />
      ) : invitations.data.content.length === 0 ? (
        <p className="text-sm text-steel-600">Aucune invitation envoyée.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {invitations.data.content.map((invitation) => (
            <li key={invitation.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <span className="min-w-[12rem] flex-1">
                <span className="block font-semibold break-all text-ink">{invitation.email}</span>
                <span className="block text-steel-600">
                  {roleMeta[invitation.role].label} · envoyée le{' '}
                  {formatLongDate(invitation.createdAt)}
                  {invitation.status === 'PENDING' &&
                    ` · valable jusqu’au ${formatLongDate(invitation.expiresAt)}`}
                </span>
              </span>
              <Badge tone={invitationStatus[invitation.status].tone}>
                {invitationStatus[invitation.status].label}
              </Badge>
              {!readOnly &&
                (invitation.status === 'PENDING' || invitation.status === 'EXPIRED') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Renvoyer l’invitation à ${invitation.email}`}
                    onClick={() =>
                      act(resend, invitation.id, `Nouveau lien envoyé à ${invitation.email}.`)
                    }
                  >
                    Renvoyer
                  </Button>
                )}
              {!readOnly && invitation.status === 'PENDING' && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger-700"
                  aria-label={`Révoquer l’invitation de ${invitation.email}`}
                  onClick={() => act(revoke, invitation.id, 'Invitation révoquée.')}
                >
                  Révoquer
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function OrganizationMembersPage() {
  const { organization } = useOrganization();
  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="membres"
        className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
      >
        <h2 id="membres" className="text-title-sm text-ink">
          Membres
        </h2>
        <Members />
      </section>
      {can(organization.myRole, 'INVITATION_MANAGE') && <Invitations />}
    </div>
  );
}
