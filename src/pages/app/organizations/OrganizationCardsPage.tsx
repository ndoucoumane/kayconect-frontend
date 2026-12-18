import { useQuery } from '@tanstack/react-query';
import { IdCard, PencilLine, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { paths } from '@/constants/routes';
import { CardStatusBadge } from '@/features/cards/components/CardStatusBadge';
import { can } from '@/features/organizations/permissions';
import {
  membersQuery,
  organizationCardsQuery,
  useAssignHolder,
  useCreateOrganizationCard,
  useReleaseHolder,
} from '@/features/organizations/queries';
import { toApiError } from '@/services/api/api-error';
import type { Member } from '@/types/organization';
import { useOrganization } from '@/features/organizations/organization-context';

const memberName = (member: Member) => `${member.firstName} ${member.lastName}`.trim();
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const isPhone = (value: string) => /^\+[1-9]\d{6,14}$/.test(value);

function CreateCardDialog({
  orgId,
  companyName,
  members,
  onClose,
}: {
  orgId: string;
  companyName: string;
  members: Member[];
  onClose: () => void;
}) {
  const create = useCreateOrganizationCard(orgId);
  const [holder, setHolder] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [label, setLabel] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Choisir un collaborateur pré-remplit son identité.
  const pickHolder = (membershipId: string) => {
    setHolder(membershipId);
    const member = members.find((item) => item.membershipId === membershipId);
    if (member) {
      setFirstName(member.firstName);
      setLastName(member.lastName);
      setEmail(member.email);
      setLabel(`Carte de ${memberName(member)}`);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalizedPhone = phone.replace(/[\s.-]/g, '');
    const found: Record<string, string> = {};
    if (!firstName.trim()) found.firstName = 'Indiquez le prénom.';
    if (!lastName.trim()) found.lastName = 'Indiquez le nom.';
    if (!label.trim()) found.label = 'Donnez un nom à la carte.';
    if (email.trim() && !isEmail(email.trim())) found.email = 'Adresse email invalide.';
    if (normalizedPhone && !isPhone(normalizedPhone)) {
      found.phone = 'Format international, par exemple +221 77 123 45 67.';
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    create.mutate(
      {
        profile: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          jobTitle: jobTitle.trim() || undefined,
          companyName,
          professionalEmail: email.trim() || undefined,
          phone: normalizedPhone || undefined,
        },
        card: { label: label.trim(), holderMembershipId: holder || undefined },
      },
      { onSuccess: onClose },
    );
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="Nouvelle carte d’entreprise"
      description="Elle est créée en brouillon sur un profil de l’entreprise, puis se complète et se publie dans l’éditeur. Le design de l’entreprise s’applique."
      size="lg"
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        {create.isError && <Alert tone="danger">{toApiError(create.error).message}</Alert>}
        <FormField
          label="Collaborateur titulaire"
          optional
          hint="Il retrouvera la carte dans « Mes cartes »."
        >
          {(field) => (
            <Select {...field} value={holder} onChange={(event) => pickHolder(event.target.value)}>
              <option value="">Aucun pour le moment</option>
              {members.map((member) => (
                <option key={member.membershipId} value={member.membershipId}>
                  {memberName(member)}
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Prénom" required error={errors.firstName}>
            {(field) => (
              <Input
                {...field}
                value={firstName}
                maxLength={100}
                onChange={(e) => setFirstName(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Nom" required error={errors.lastName}>
            {(field) => (
              <Input
                {...field}
                value={lastName}
                maxLength={100}
                onChange={(e) => setLastName(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Fonction" optional>
            {(field) => (
              <Input
                {...field}
                value={jobTitle}
                maxLength={150}
                onChange={(e) => setJobTitle(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Email professionnel" optional error={errors.email}>
            {(field) => (
              <Input
                {...field}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Téléphone" optional error={errors.phone}>
            {(field) => (
              <Input
                {...field}
                type="tel"
                inputMode="tel"
                value={phone}
                placeholder="+221 77 123 45 67"
                onChange={(e) => setPhone(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Nom de la carte" required error={errors.label}>
            {(field) => (
              <Input
                {...field}
                value={label}
                maxLength={100}
                onChange={(e) => setLabel(e.target.value)}
              />
            )}
          </FormField>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" loading={create.isPending}>
            Créer la carte
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Cartes de l'entreprise : création, attribution aux collaborateurs, accès à l'éditeur. */
export function OrganizationCardsPage() {
  const { organization, readOnly } = useOrganization();
  const cards = useQuery(organizationCardsQuery(organization.id));
  const manage = can(organization.myRole, 'ORGANIZATION_CARDS_MANAGE') && !readOnly;
  const members = useQuery({
    ...membersQuery(organization.id),
    enabled: can(organization.myRole, 'MEMBER_READ'),
  });
  const assign = useAssignHolder(organization.id);
  const release = useReleaseHolder(organization.id);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const memberList = members.data?.content ?? [];
  const holderName = (userId?: string) => {
    const member = memberList.find((item) => item.userId === userId);
    return member ? memberName(member) : undefined;
  };

  return (
    <section
      aria-labelledby="cartes-entreprise"
      className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="cartes-entreprise" className="text-title-sm text-ink">
            Cartes de l’entreprise
          </h2>
          <p className="mt-1 text-sm text-steel-600">
            Elles appartiennent à l’organisation : leur lien reste le même quand vous changez de
            titulaire.
          </p>
        </div>
        {manage && (
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" />
            Nouvelle carte
          </Button>
        )}
      </div>
      {error && <Alert tone="danger">{error}</Alert>}
      {cards.isError ? (
        <ErrorState
          title="Les cartes n’ont pas pu être chargées"
          onRetry={() => void cards.refetch()}
        />
      ) : !cards.data ? (
        <Skeleton className="h-32 rounded-xl" />
      ) : cards.data.content.length === 0 ? (
        <EmptyState
          icon={<IdCard />}
          title="Aucune carte d’entreprise"
          description="Créez une carte pour chaque collaborateur : elle porte le design de l’entreprise et reste la propriété de l’organisation."
        />
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {cards.data.content.map((card) => (
            <li key={card.id} className="flex flex-wrap items-center gap-3 py-3.5">
              <span className="min-w-[12rem] flex-1">
                <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                  {card.label}
                  <CardStatusBadge status={card.status} />
                </span>
                <span className="block text-sm text-steel-600">
                  {holderName(card.holderUserId) ??
                    (card.holderUserId ? 'Collaborateur' : 'Sans titulaire')}
                </span>
              </span>
              {manage && memberList.length > 0 && (
                <select
                  aria-label={`Titulaire de ${card.label}`}
                  value={
                    memberList.find((member) => member.userId === card.holderUserId)
                      ?.membershipId ?? ''
                  }
                  disabled={assign.isPending || release.isPending}
                  onChange={(event) => {
                    setError(null);
                    const onError = (failure: unknown) => setError(toApiError(failure).message);
                    if (event.target.value) {
                      assign.mutate(
                        { cardId: card.id, membershipId: event.target.value },
                        { onError },
                      );
                    } else {
                      release.mutate(card.id, { onError });
                    }
                  }}
                  className="h-9 rounded-lg border border-line bg-white px-2.5 text-sm text-ink focus-ring"
                >
                  <option value="">Sans titulaire</option>
                  {memberList.map((member) => (
                    <option key={member.membershipId} value={member.membershipId}>
                      {memberName(member)}
                    </option>
                  ))}
                </select>
              )}
              {manage && (
                <ButtonLink to={paths.editCard(card.id)} variant="secondary" size="sm">
                  <PencilLine aria-hidden="true" />
                  Modifier
                </ButtonLink>
              )}
            </li>
          ))}
        </ul>
      )}
      {creating && (
        <CreateCardDialog
          orgId={organization.id}
          companyName={organization.name}
          members={memberList}
          onClose={() => setCreating(false)}
        />
      )}
    </section>
  );
}
